"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth/client";
import { btnBuy, card, errorBox, input, label } from "@/lib/ui";

export function SignInForm() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (identifier.includes("@")) {
        const result = await authClient.signIn.email({
          email: identifier.trim().toLowerCase(),
          password,
        });
        if (result.error) throw new Error(result.error.message || "Invalid email or password.");
      } else {
        const response = await fetch("/api/auth/username-sign-in", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ identifier: identifier.trim(), password }),
        });
        if (!response.ok) {
          const result = await response.json().catch(() => ({}));
          throw new Error(result.error || "Invalid username or password.");
        }
      }
      router.push("/account");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed. Check your details and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className={`${card} space-y-4 p-5`}>
      <div>
        <label className={label} htmlFor="signin-identifier">Gmail or username</label>
        <input id="signin-identifier" required autoComplete="username" value={identifier} onChange={(event) => setIdentifier(event.target.value)} placeholder="you@gmail.com or username" className={input} />
      </div>
      <div>
        <label className={label} htmlFor="signin-password">Password</label>
        <input id="signin-password" type="password" required autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} className={input} />
      </div>
      {error && <p className={errorBox}>{error}</p>}
      <button disabled={busy} className={`${btnBuy} w-full py-3`}>{busy ? "Signing in…" : "Sign in"}</button>
      <div className="flex flex-wrap justify-between gap-2 text-sm">
        <Link href="/auth/forgot-username" className="font-semibold text-blue-700 hover:underline">Forgot username?</Link>
        <Link href="/auth/forgot-password" className="font-semibold text-blue-700 hover:underline">Forgot password?</Link>
      </div>
      <p className="text-center text-sm text-slate-600">New to Marketly? <Link href="/auth/sign-up" className="font-semibold text-blue-700 hover:underline">Create an account</Link></p>
    </form>
  );
}
