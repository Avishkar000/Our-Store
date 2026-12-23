import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getCurrentAuthUser } from "@/lib/auth/server";

export async function getCurrentProfile() {
  const authUser = await getCurrentAuthUser();
  if (!authUser?.email || !authUser.emailVerified) return null;

  const [profile] = await db
    .select()
    .from(users)
    .where(eq(users.authUserId, authUser.id))
    .limit(1);
  return profile ?? null;
}

/** A missing auth configuration should not break public guest checkout. */
export async function getOptionalCurrentProfile() {
  try {
    return await getCurrentProfile();
  } catch {
    return null;
  }
}
