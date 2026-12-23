import Link from "next/link";
import { SignUpForm } from "@/components/auth/SignUpForm";

export const metadata = { title: "Create account – Marketly" };

export default function SignUpPage() {
  return (
    <div className="mx-auto max-w-xl space-y-5">
      <div>
        <p className="text-sm text-slate-500"><Link href="/" className="hover:underline">Home</Link> / Create account</p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">Create your Marketly account</h1>
        <p className="mt-1 text-sm text-slate-600">Choose your account type, verify your Gmail address with an OTP, and create your username and password.</p>
      </div>
      <SignUpForm />
    </div>
  );
}
