"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth/client";
import { btnBuy, card, errorBox, input, label, successBox } from "@/lib/ui";

export function ForgotPasswordForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function sendCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await authClient.emailOtp.requestPasswordReset({ email: email.trim().toLowerCase() });
      if (result.error) throw new Error(result.error.message || "Could not send a reset code.");
      setSent(true);
      setMessage("If this email belongs to a Marketly account, a password-reset code has been sent.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send a reset code.");
    } finally {
      setBusy(false);
    }
  }

  async function resetPassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await authClient.emailOtp.resetPassword({
        email: email.trim().toLowerCase(),
        otp: otp.trim(),
        newPassword,
      });
      if (result.error) throw new Error(result.error.message || "The code is invalid or expired.");
      router.push("/auth/sign-in?reset=success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Password reset failed. Request a new code and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className={`${card} space-y-4 p-5`}>
      {!sent ? (
        <form onSubmit={sendCode} className="space-y-4">
          <div>
            <label className={label} htmlFor="reset-email">Linked Gmail address</label>
            <input id="reset-email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@gmail.com" className={input} />
          </div>
          {error && <p className={errorBox}>{error}</p>}
          <button disabled={busy} className={`${btnBuy} w-full py-3`}>{busy ? "Sending…" : "Send password reset OTP"}</button>
        </form>
      ) : (
        <form onSubmit={resetPassword} className="space-y-4">
          <p className={successBox}>{message}</p>
          <div>
            <label className={label} htmlFor="reset-otp">Password reset OTP</label>
            <input id="reset-otp" required inputMode="numeric" autoComplete="one-time-code" maxLength={8} value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, ""))} className={input} />
          </div>
          <div>
            <label className={label} htmlFor="reset-new-password">New password</label>
            <input id="reset-new-password" type="password" required minLength={8} maxLength={128} autoComplete="new-password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} className={input} />
          </div>
          {error && <p className={errorBox}>{error}</p>}
          <button disabled={busy} className={`${btnBuy} w-full py-3`}>{busy ? "Resetting…" : "Set new password"}</button>
        </form>
      )}
      <Link href="/auth/sign-in" className="block text-center text-sm font-semibold text-blue-700 hover:underline">Back to sign in</Link>
    </section>
  );
}
