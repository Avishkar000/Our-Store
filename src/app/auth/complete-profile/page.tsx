import Link from "next/link";
import { redirect } from "next/navigation";
import { CompleteProfileForm } from "@/components/auth/CompleteProfileForm";
import { getCurrentAuthUser } from "@/lib/auth/server";
import { getCurrentProfile } from "@/lib/auth/profile";

export const dynamic = "force-dynamic";
export const metadata = { title: "Complete account – Marketly" };

export default async function CompleteProfilePage() {
  const user = await getCurrentAuthUser();
  if (!user?.emailVerified) redirect("/auth/sign-in");
  const profile = await getCurrentProfile();
  if (profile) redirect("/account");

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <div>
        <p className="text-sm text-slate-500"><Link href="/" className="hover:underline">Home</Link> / Complete account</p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">Finish setting up your account</h1>
        <p className="mt-1 text-sm text-slate-600">Your email is verified. Choose your account type and Marketly username.</p>
      </div>
      <CompleteProfileForm defaultUsername={user.name ?? ""} />
    </div>
  );
}
