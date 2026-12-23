import Link from "next/link";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export const metadata = { title: "Forgot password – Marketly" };

export default function ForgotPasswordPage() {
  return (
    <div className="mx-auto max-w-md space-y-5">
      <div>
        <p className="text-sm text-slate-500"><Link href="/auth/sign-in" className="hover:underline">Sign in</Link> / Forgot password</p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">Reset your password</h1>
        <p className="mt-1 text-sm text-slate-600">We will send a one-time code to the Gmail address on your account. Your old password cannot be retrieved or emailed.</p>
      </div>
      <ForgotPasswordForm />
    </div>
  );
}
