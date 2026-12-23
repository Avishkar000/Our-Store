"use client";

import { useState } from "react";
import Link from "next/link";
import { sendUsernameReminderAction } from "@/app/actions/account";
import { btnBuy, card, errorBox, input, label, successBox } from "@/lib/ui";

export function ForgotUsernameForm() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const result = await sendUsernameReminderAction(email);
      if (!result.ok) throw new Error(result.error || "Could not process the request.");
      setMessage(result.message || "Check your inbox.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not process the request.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className={`${card} space-y-4 p-5`}>
      <div>
        <label className={label} htmlFor="forgot-username-email">Linked Gmail address</label>
        <input id="forgot-username-email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@gmail.com" className={input} />
      </div>
      {message && <p className={successBox}>{message}</p>}
      {error && <p className={errorBox}>{error}</p>}
      <button disabled={busy} className={`${btnBuy} w-full py-3`}>{busy ? "Checking…" : "Send my username"}</button>
      <Link href="/auth/sign-in" className="block text-center text-sm font-semibold text-blue-700 hover:underline">Back to sign in</Link>
    </form>
  );
}
