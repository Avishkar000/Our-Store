import Link from "next/link";
import { ListingForm } from "@/components/ListingForm";
import { card } from "@/lib/ui";

export const metadata = { title: "List an item – Marketly" };

export default function ListItemPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div>
        <p className="text-sm text-slate-500"><Link href="/" className="hover:underline">Home</Link> / List an item</p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">List your own item</h1>
        <p className="mt-1 text-sm text-slate-600">Enter the item details below. Your listing will be saved to the shared website database and become visible to visitors.</p>
      </div>
      <div className={`${card} p-4 text-sm text-slate-600`}>
        No sign-in or account is required. Please enter accurate product information and the correct price and stock quantity.
      </div>
      <ListingForm />
    </div>
  );
}
