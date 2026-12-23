import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { auth, assertAuthEnvironment } from "@/lib/auth/server";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    assertAuthEnvironment();
    const body = (await request.json()) as { identifier?: unknown; password?: unknown };
    const identifier = typeof body.identifier === "string" ? body.identifier.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!identifier || !password || identifier.includes("@")) {
      return NextResponse.json({ error: "Invalid email/username or password." }, { status: 401 });
    }

    const username = identifier.toLowerCase();
    const [profile] = await db
      .select({ email: users.email })
      .from(users)
      .where(eq(users.username, username))
      .limit(1);

    if (!profile?.email) {
      return NextResponse.json({ error: "Invalid email/username or password." }, { status: 401 });
    }

    return await auth.api.signInEmail({
      body: { email: profile.email, password },
      headers: request.headers,
      asResponse: true,
    });
  } catch (error) {
    console.error("Username sign-in failed:", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json({ error: "Sign-in is temporarily unavailable. Please try again." }, { status: 503 });
  }
}
