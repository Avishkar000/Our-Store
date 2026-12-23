import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/auth/profile";
import { getCurrentAuthUser } from "@/lib/auth/server";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { DeleteAccountSection } from "@/components/auth/DeleteAccountSection";
import { card, btnBuy } from "@/lib/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "My account – Marketly" };

export default async function AccountPage() {
  const user = await getCurrentAuthUser();
  if (!user?.emailVerified) redirect("/auth/sign-in");
  const profile = await getCurrentProfile();
  if (!profile) redirect("/auth/complete-profile");

  const isSeller = profile.role === "seller";
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <p className="text-sm text-slate-500"><Link href="/" className="hover:underline">Home</Link> / My account</p>
        <h1 className="mt-2 text-2xl font-bold text-[#18382d]">My Marketly account</h1>
      </div>
      <section className={`${card} space-y-3 p-5`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{isSeller ? "Seller account" : "Customer account"}</p>
            <h2 className="mt-1 text-xl font-bold text-[#18382d]">{profile.username}</h2>
          </div>
          <span className="rounded-full bg-[#f0f8ed] px-3 py-1 text-xs font-semibold text-[#28634d]">Email verified</span>
        </div>
        <div className="grid gap-2 text-sm text-slate-700 sm:grid-cols-2">
          <p><span className="font-semibold">Username:</span> {profile.username}</p>
          <p><span className="font-semibold">Gmail:</span> {profile.email}</p>
          <p><span className="font-semibold">Account type:</span> {isSeller ? "Seller" : "Customer"}</p>
        </div>
        <div className="flex flex-wrap gap-3 border-t border-[#e0e9e1] pt-4">
          {isSeller ? (
            <Link href="/list-item" className={btnBuy}>List an item</Link>
          ) : (
            <Link href="/search" className={btnBuy}>Browse items</Link>
          )}
          <SignOutButton />
        </div>
      </section>
      {isSeller ? (
        <p className="text-sm text-slate-600">Your seller profile and listings are stored in the Marketly database. Items you publish are linked to this seller account.</p>
      ) : (
        <p className="text-sm text-slate-600">You can browse items and place Cash on Delivery orders. When you are signed in, your orders are linked to this customer account.</p>
      )}
      <DeleteAccountSection accountType={isSeller ? "seller" : "customer"} />
    </div>
  );
}
