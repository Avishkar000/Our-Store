import { createNeonAuth } from "@neon/auth/next/server";

const authBaseUrl = process.env.NEON_AUTH_BASE_URL ?? "https://missing-neon-auth.invalid/neondb/auth";
const cookieSecret =
  process.env.NEON_AUTH_COOKIE_SECRET ?? "build-only-placeholder-secret-change-before-deploy-000000";

export const auth = createNeonAuth({
  baseUrl: authBaseUrl,
  cookies: { secret: cookieSecret },
});

export function assertAuthEnvironment() {
  if (!process.env.NEON_AUTH_BASE_URL || !process.env.NEON_AUTH_COOKIE_SECRET) {
    throw new Error("Set NEON_AUTH_BASE_URL and NEON_AUTH_COOKIE_SECRET in your hosting environment.");
  }
}

export async function getCurrentAuthUser() {
  assertAuthEnvironment();
  const { data: session } = await auth.getSession();
  return session?.user ?? null;
}
