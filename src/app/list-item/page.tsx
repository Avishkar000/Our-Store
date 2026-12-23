import Link from "next/link";
import { redirect } from "next/navigation";
import { ListingForm } from "@/components/ListingForm";
import { getCurrentAuthUser } from "@/lib/auth/server";
import { getCurrentProfile } from "@/lib/auth/profile";

export const dynamic = "force-dynamic";
export const metadata = { title: "List an item – Marketly" };

export default async function ListItemPage() {
  const user = await getCurrentAuthUser();
  if (!user?.emailVerified) redirect("/auth/sign-in");
  const profile = await getCurrentProfile();
  if (!profile) redirect("/auth/complete-profile");
  if (profile.role !== "seller") redirect("/account");

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div>
        <p className="text-sm text-slate-500"><Link href="/" className="hover:underline">Home</Link> / List an item</p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">List your own item</h1>
        <p className="mt-1 text-sm text-slate-600">Enter the item details below. Your listing will be saved to the shared website database and linked to your Seller Account.</p>
      </div>
      <ListingForm />
    </div>
  );
}
