"use server";

import { and, eq, or } from "drizzle-orm";
import { db } from "@/db";
import { products, users } from "@/db/schema";
import { auth, getCurrentAuthUser } from "@/lib/auth/server";
import { sendAccountRecoveryEmail } from "@/lib/email";

export type AccountRole = "seller" | "customer";

const USERNAME_RE = /^[a-z0-9_]{3,20}$/;

export async function completeAccountProfileAction(usernameInput: string, roleInput: string) {
  const user = await getCurrentAuthUser();
  if (!user?.email || !user.emailVerified) {
    return { ok: false, error: "Verify your email before completing account setup." };
  }

  const username = usernameInput.trim().toLowerCase();
  if (!USERNAME_RE.test(username)) {
    return { ok: false, error: "Username must be 3–20 characters and use only letters, numbers, or underscores." };
  }
  if (roleInput !== "seller" && roleInput !== "customer") {
    return { ok: false, error: "Choose Seller Account or Customer Account." };
  }

  const role = roleInput as AccountRole;
  const [byAuthId] = await db.select().from(users).where(eq(users.authUserId, user.id)).limit(1);

  if (byAuthId) {
    if (byAuthId.role !== role) {
      return { ok: false, error: "This account already has a different account type. Contact support to change it." };
    }
    const [usernameOwner] = await db.select({ id: users.id }).from(users).where(eq(users.username, username)).limit(1);
    if (usernameOwner && usernameOwner.id !== byAuthId.id) {
      return { ok: false, error: "That username is already taken. Choose another one." };
    }
    await db.update(users).set({ username, name: username }).where(eq(users.id, byAuthId.id));
    return { ok: true, role };
  }

  const [byEmail] = await db.select().from(users).where(eq(users.email, user.email.toLowerCase())).limit(1);
  if (byEmail?.authUserId && byEmail.authUserId !== user.id) {
    return { ok: false, error: "This email is already linked to another account." };
  }

  const [usernameOwner] = await db.select({ id: users.id }).from(users).where(eq(users.username, username)).limit(1);
  if (usernameOwner && usernameOwner.id !== byEmail?.id) {
    return { ok: false, error: "That username is already taken. Choose another one." };
  }

  if (byEmail) {
    await db.update(users).set({
      authUserId: user.id,
      username,
      name: username,
      role,
    }).where(eq(users.id, byEmail.id));
  } else {
    await db.insert(users).values({
      authUserId: user.id,
      username,
      name: username,
      email: user.email.toLowerCase(),
      role,
    });
  }

  return { ok: true, role };
}

export async function sendUsernameReminderAction(emailInput: string) {
  const email = emailInput.trim().toLowerCase();
  if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email) || email.length > 254) {
    return { ok: false, error: "Enter a valid Gmail address." };
  }

  try {
    const [profile] = await db
      .select({ username: users.username })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (profile?.username) {
      const sent = await sendAccountRecoveryEmail(
        email,
        "Your Marketly username",
        `Your Marketly username is: ${profile.username}\\n\\nFor security, your password cannot be emailed. Use the Forgot password option to reset it.`,
      );
      if (!sent) console.error("Could not send the Marketly username reminder.");
    }
  } catch (error) {
    console.error("Username reminder failed:", error instanceof Error ? error.message : "Unknown error");
  }

  return {
    ok: true,
    message: "If this email belongs to a Marketly account, we have sent the username to it.",
  };
}

/**
 * Permanently deletes the signed-in user's Neon Auth identity and Marketly
 * profile. Seller-owned listings are removed; other sellers' listings remain.
 */
export async function deleteAccountAction(passwordInput: string, confirmationInput: string) {
  if (confirmationInput.trim().toUpperCase() !== "DELETE") {
    return { ok: false, error: "Type DELETE exactly to confirm account removal." };
  }

  const password = passwordInput;
  if (typeof password !== "string" || password.length < 8 || password.length > 128) {
    return { ok: false, error: "Enter your current password (8–128 characters)." };
  }

  const user = await getCurrentAuthUser();
  if (!user?.id || !user.email || !user.emailVerified) {
    return { ok: false, error: "Your verified session has expired. Sign in again and retry." };
  }

  const [profile] = await db
    .select({ id: users.id, role: users.role })
    .from(users)
    .where(eq(users.authUserId, user.id))
    .limit(1);

  if (!profile) {
    return { ok: false, error: "Your Marketly profile could not be found. Please contact support." };
  }

  // Neon Auth requires the current password for a self-service account deletion.
  let authDeletion: Awaited<ReturnType<typeof auth.deleteUser>>;
  try {
    authDeletion = await auth.deleteUser({ password });
  } catch (error) {
    console.error("Marketly account deletion failed at Neon Auth:", error instanceof Error ? error.message : "Unknown error");
    return { ok: false, error: "The account could not be deleted. Check your password and try again." };
  }

  if (authDeletion.error) {
    return { ok: false, error: authDeletion.error.message || "The account could not be deleted. Check your password and try again." };
  }

  try {
    await db.transaction(async (tx) => {
      if (profile.role === "seller") {
        // Also remove legacy seller listings that predate seller_id linking.
        await tx.delete(products).where(
          or(
            eq(products.sellerId, profile.id),
            eq(products.sellerEmail, user.email!.toLowerCase()),
          ),
        );
      }

      // The schema cascades this delete to the account's cart and customer orders.
      // Product snapshots in other customers' orders are retained by their FK rules.
      await tx.delete(users).where(
        and(eq(users.id, profile.id), eq(users.authUserId, user.id)),
      );
    });
  } catch (error) {
    console.error("Marketly profile cleanup failed after Neon Auth deletion:", error instanceof Error ? error.message : "Unknown error");
    return {
      ok: false,
      error: "Your login was deleted, but Marketly could not finish removing your profile and listings. Contact support before creating another account with this email.",
    };
  }

  return { ok: true };
}
