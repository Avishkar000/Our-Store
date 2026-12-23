"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { completeAccountProfileAction } from "@/app/actions/account";
import { authClient } from "@/lib/auth/client";
import { card, input, label, btnBuy, errorBox, successBox } from "@/lib/ui";

type Role = "seller" | "customer";

export function SignUpForm() {
  const router = useRouter();
  const [role, setRole] = useState<Role>("customer");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"details" | "otp" | "complete">("details");
  const [busy, setBusy] = useState(false);
  const [verified, setVerified] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submitDetails(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const result = await authClient.signUp.email({
        email: email.trim().toLowerCase(),
        password,
        name: username.trim(),
      });
      if (result.error) throw new Error(result.error.message || "Could not create your account.");
      setStep("otp");
      setMessage("We sent a verification code to your email address. Check your inbox and spam folder.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create your account. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function resendOtp() {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const result = await authClient.emailOtp.sendVerificationOtp({
        email: email.trim().toLowerCase(),
        type: "email-verification",
      });
      if (result.error) throw new Error(result.error.message || "Could not resend the code.");
      setMessage("A new verification code has been sent.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not resend the code.");
    } finally {
      setBusy(false);
    }
  }

  async function verifyAndCreateProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const result = await authClient.emailOtp.verifyEmail({
        email: email.trim().toLowerCase(),
        otp: otp.trim(),
      });
      if (result.error) throw new Error(result.error.message || "The verification code is incorrect or expired.");

      setVerified(true);
      let sessionResult = await authClient.getSession();
      if (!sessionResult.data?.user) {
        const signInResult = await authClient.signIn.email({
          email: email.trim().toLowerCase(),
          password,
        });
        if (signInResult.error) {
          setStep("complete");
          setMessage("Your email is verified. Sign in with your email and password to finish account setup.");
          return;
        }
        sessionResult = await authClient.getSession();
      }

      const profile = await completeAccountProfileAction(username, role);
      if (!profile.ok) {
        setStep("complete");
        setError(profile.error || "Your profile could not be saved.");
        return;
      }
      router.push("/account");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not verify your email. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function finishProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (!verified) {
        const signInResult = await authClient.signIn.email({
          email: email.trim().toLowerCase(),
          password,
        });
        if (signInResult.error) throw new Error("Email verified. Please sign in to complete your account.");
      }
      const profile = await completeAccountProfileAction(username, role);
      if (!profile.ok) throw new Error(profile.error || "Could not save your profile.");
      router.push("/account");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not finish account setup.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className={`${card} space-y-5 p-5`}>
      {step === "details" && (
        <form onSubmit={submitDetails} className="space-y-4">
          <div>
            <p className={label}>Choose account type</p>
            <div className="grid grid-cols-2 gap-3">
              <label className={`cursor-pointer rounded-md border p-3 ${role === "seller" ? "border-amber-500 bg-amber-50" : "border-slate-200"}`}>
                <input type="radio" name="role" value="seller" checked={role === "seller"} onChange={() => setRole("seller")} className="mr-2" />
                <span className="font-semibold">Seller Account</span>
                <span className="mt-1 block text-xs text-slate-600">List and manage items.</span>
              </label>
              <label className={`cursor-pointer rounded-md border p-3 ${role === "customer" ? "border-amber-500 bg-amber-50" : "border-slate-200"}`}>
                <input type="radio" name="role" value="customer" checked={role === "customer"} onChange={() => setRole("customer")} className="mr-2" />
                <span className="font-semibold">Customer Account</span>
                <span className="mt-1 block text-xs text-slate-600">Shop and track your orders.</span>
              </label>
            </div>
          </div>
          <div>
            <label className={label} htmlFor="signup-email">Gmail address</label>
            <input id="signup-email" type="email" required maxLength={254} autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@gmail.com" className={input} />
          </div>
          <div>
            <label className={label} htmlFor="signup-username">Create username</label>
            <input id="signup-username" required minLength={3} maxLength={20} pattern="[A-Za-z0-9_]{3,20}" autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} placeholder="letters, numbers or underscore" className={input} />
            <p className="mt-1 text-xs text-slate-500">Use 3–20 letters, numbers or underscores. This is also your sign-in username.</p>
          </div>
          <div>
            <label className={label} htmlFor="signup-password">Create password</label>
            <input id="signup-password" type="password" required minLength={8} maxLength={128} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters" className={input} />
          </div>
          {error && <p className={errorBox}>{error}</p>}
          <button disabled={busy} className={`${btnBuy} w-full py-3`}>{busy ? "Creating account…" : "Sign up"}</button>
        </form>
      )}

      {step === "otp" && (
        <form onSubmit={verifyAndCreateProfile} className="space-y-4">
          <div className={successBox}>
            <p className="font-semibold">Verify your Gmail address</p>
            <p className="mt-1 text-sm">Enter the one-time code sent to {email}.</p>
          </div>
          <div>
            <label className={label} htmlFor="signup-otp">Email verification code</label>
            <input id="signup-otp" required inputMode="numeric" autoComplete="one-time-code" maxLength={8} value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, ""))} placeholder="Enter OTP" className={input} />
          </div>
          {message && <p className="text-sm text-slate-600">{message}</p>}
          {error && <p className={errorBox}>{error}</p>}
          <button disabled={busy} className={`${btnBuy} w-full py-3`}>{busy ? "Verifying…" : "Verify email and create account"}</button>
          <button type="button" onClick={resendOtp} disabled={busy} className="w-full text-sm font-semibold text-blue-700 hover:underline">Resend code</button>
        </form>
      )}

      {step === "complete" && (
        <form onSubmit={finishProfile} className="space-y-4">
          {message && <p className="text-sm text-slate-600">{message}</p>}
          <p className="text-sm text-slate-600">Finish your Marketly profile. Your password is stored securely by Neon Auth, not in the marketplace profile table.</p>
          <div>
            <label className={label} htmlFor="complete-username">Username</label>
            <input id="complete-username" required minLength={3} maxLength={20} pattern="[A-Za-z0-9_]{3,20}" value={username} onChange={(event) => setUsername(event.target.value)} className={input} />
          </div>
          <div>
            <label className={label} htmlFor="complete-role">Account type</label>
            <select id="complete-role" value={role} onChange={(event) => setRole(event.target.value as Role)} className={input}>
              <option value="customer">Customer Account</option>
              <option value="seller">Seller Account</option>
            </select>
          </div>
          {error && <p className={errorBox}>{error}</p>}
          <button disabled={busy} className={`${btnBuy} w-full py-3`}>{busy ? "Saving…" : "Complete account setup"}</button>
        </form>
      )}
      {message && step === "details" && <p className="text-sm text-slate-600">{message}</p>}
    </section>
  );
}
