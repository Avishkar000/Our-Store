import Link from "next/link";

export const metadata = { title: "Account deleted – Marketly" };

export default function AccountDeletedPage() {
  return (
    <main className="mx-auto flex max-w-xl flex-col items-center gap-4 py-16 text-center">
      <div className="grid h-16 w-16 place-items-center rounded-full bg-[#edf6e8] text-3xl text-[#28634d]" aria-hidden="true">✓</div>
      <h1 className="text-2xl font-extrabold text-[#18382d]">Your account has been deleted</h1>
      <p className="text-sm leading-6 text-slate-600">
        Your Marketly login and account data have been removed. You can continue browsing the marketplace as a guest.
      </p>
      <Link href="/" className="rounded-xl bg-[#cce7a2] px-4 py-2.5 text-sm font-bold text-[#18382d] hover:brightness-95">
        Return to Marketly
      </Link>
    </main>
  );
}
