import Link from "next/link";
import { SignInForm } from "@/components/auth/SignInForm";

export const metadata = { title: "Sign in – Marketly" };

export default function SignInPage() {
  return (
    <div className="mx-auto max-w-md space-y-5">
      <div>
        <p className="text-sm text-slate-500"><Link href="/" className="hover:underline">Home</Link> / Sign in</p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">Sign in to Marketly</h1>
        <p className="mt-1 text-sm text-slate-600">Use your verified email address or your Marketly username.</p>
      </div>
      <SignInForm />
    </div>
  );
}
