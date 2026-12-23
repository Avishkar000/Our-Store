import Link from "next/link";
import { CATEGORIES } from "@/lib/constants";
import { getCurrentAuthUser } from "@/lib/auth/server";
import { getOptionalCurrentProfile } from "@/lib/auth/profile";
import { SignOutButton } from "@/components/auth/SignOutButton";

export default async function Header() {
  const authUser = await getCurrentAuthUser().catch(() => null);
  const profile = authUser?.emailVerified ? await getOptionalCurrentProfile() : null;
  const isSignedIn = Boolean(authUser?.emailVerified);
  const displayName =
    profile?.username ??
    authUser?.name?.trim() ??
    authUser?.email?.split("@")[0] ??
    "My account";
  const initials =
    displayName
      .split(/[\s._-]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "M";
  const accountType =
    profile?.role === "seller"
      ? "Seller account"
      : profile?.role === "customer"
        ? "Customer account"
        : "Marketly account";

  return (
    <header className="sticky top-0 z-40 shadow-[0_8px_24px_rgba(18,55,42,0.12)]">
      <div className="bg-nav text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3">
          <Link href="/" className="flex shrink-0 items-center gap-2.5 text-xl font-extrabold tracking-tight">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent text-lg font-black text-[#18382d] shadow-sm">M</span>
            <span>Marketly</span>
          </Link>

          <form action="/search" className="order-3 flex w-full min-w-[180px] flex-1 sm:order-none sm:w-auto">
            <input
              name="q"
              aria-label="Search items by name"
              placeholder="Search items from local shops..."
              className="min-w-0 flex-1 rounded-l-xl border border-white/10 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-accent/70"
            />
            <button type="submit" className="rounded-r-xl bg-accent px-4 text-sm font-bold text-[#18382d] transition hover:brightness-95">
              Search
            </button>
          </form>

          {isSignedIn ? (
            <details className="group relative ml-auto shrink-0">
              <summary className="flex cursor-pointer list-none items-center gap-2.5 rounded-xl border border-white/15 bg-white/10 py-1.5 pl-1.5 pr-3 transition hover:bg-white/15 [&::-webkit-details-marker]:hidden">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-buy text-sm font-extrabold text-[#18382d] ring-2 ring-white/20">
                  {initials}
                </span>
                <span className="max-w-28 text-left sm:max-w-40">
                  <span className="block truncate text-sm font-bold leading-5">{displayName}</span>
                  <span className="block text-[11px] leading-4 text-emerald-100">Signed in</span>
                </span>
                <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4 text-emerald-100 transition group-open:rotate-180">
                  <path fillRule="evenodd" d="M5.22 7.47a.75.75 0 0 1 1.06 0L10 11.19l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 8.53a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" />
                </svg>
              </summary>

              <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-[#dce8df] bg-white p-2 text-[#18382d] shadow-xl">
                <div className="rounded-xl bg-[#f1f7ef] px-3 py-3">
                  <p className="truncate text-sm font-bold">{displayName}</p>
                  <p className="mt-0.5 truncate text-xs text-slate-500">{authUser?.email}</p>
                  <p className="mt-2 inline-flex rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-[#28634d]">{accountType} · Signed in</p>
                </div>
                <Link href="/account" className="mt-1 block rounded-xl px-3 py-2.5 text-sm font-semibold transition hover:bg-[#f1f7ef]">
                  My account
                </Link>
                {profile?.role === "seller" && (
                  <Link href="/list-item" className="block rounded-xl px-3 py-2.5 text-sm font-semibold transition hover:bg-[#f1f7ef]">
                    List an item
                  </Link>
                )}
                <div className="mt-1 border-t border-slate-100 px-1 pt-2">
                  <SignOutButton />
                </div>
              </div>
            </details>
          ) : (
            <div className="ml-auto flex shrink-0 items-center gap-2">
              <Link href="/auth/sign-in" className="rounded-xl border border-white/35 px-3 py-2 text-sm font-semibold text-white transition hover:bg-white/10">
                Sign in
              </Link>
              <Link href="/auth/sign-up" className="rounded-xl bg-accent px-3 py-2 text-sm font-bold text-[#18382d] transition hover:brightness-95">
                Sign up
              </Link>
            </div>
          )}
        </div>
      </div>

      <nav className="bg-subnav text-sm text-white">
        <div className="mx-auto flex max-w-7xl items-center gap-5 overflow-x-auto whitespace-nowrap px-4 py-2.5">
          <Link href="/search" className="font-bold text-emerald-100 hover:text-white">All listed items</Link>
          {CATEGORIES.map((category) => (
            <Link key={category.slug} href={`/search?category=${category.slug}`} className="text-white/85 transition hover:text-accent">
              {category.name}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
