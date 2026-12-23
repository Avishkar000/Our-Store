"use server";

import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getCurrentAuthUser } from "@/lib/auth/server";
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
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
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
        `Your Marketly username is: ${profile.username}\n\nFor security, your password cannot be emailed. Use the Forgot password option to reset it.`,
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
