import Link from "next/link";
import { ForgotUsernameForm } from "@/components/auth/ForgotUsernameForm";

export const metadata = { title: "Forgot username – Marketly" };

export default function ForgotUsernamePage() {
  return (
    <div className="mx-auto max-w-md space-y-5">
      <div>
        <p className="text-sm text-slate-500"><Link href="/auth/sign-in" className="hover:underline">Sign in</Link> / Forgot username</p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">Recover your username</h1>
        <p className="mt-1 text-sm text-slate-600">Enter the Gmail address linked to your Marketly account.</p>
      </div>
      <ForgotUsernameForm />
    </div>
  );
}
