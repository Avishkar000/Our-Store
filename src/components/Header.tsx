import Link from "next/link";
import { CATEGORIES } from "@/lib/constants";

export default function Header() {
  return (
    <header className="sticky top-0 z-40 shadow-sm">
      <div className="bg-nav text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3">
          <Link href="/" className="flex shrink-0 items-center gap-2 text-xl font-bold">
            <span className="grid h-8 w-8 place-items-center rounded bg-accent text-base font-black text-slate-900">L</span>
            Marketly
          </Link>
          <form action="/search" className="flex min-w-[180px] flex-1">
            <input
              name="q"
              aria-label="Search items by name"
              placeholder="Search items by name..."
              className="min-w-0 flex-1 rounded-l-md bg-white px-3 py-2 text-sm text-slate-900 outline-none"
            />
            <button type="submit" className="rounded-r-md bg-accent px-4 text-sm font-semibold text-slate-900 hover:brightness-95">
              Search
            </button>
          </form>
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/account" className="rounded-md border border-white/50 px-3 py-2 text-sm font-semibold text-white hover:bg-white/10">My account</Link>
            <Link href="/auth/sign-in" className="rounded-md bg-white px-3 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-100">Sign in</Link>
            <Link href="/auth/sign-up" className="rounded-md bg-accent px-3 py-2 text-sm font-semibold text-slate-900 hover:brightness-95">Sign up</Link>
          </div>
        </div>
      </div>
      <nav className="bg-subnav text-sm text-white">
        <div className="mx-auto flex max-w-7xl items-center gap-5 overflow-x-auto whitespace-nowrap px-4 py-2">
          <Link href="/search" className="font-semibold hover:underline">All listed items</Link>
          {CATEGORIES.map((category) => (
            <Link key={category.slug} href={`/search?category=${category.slug}`} className="hover:underline">
              {category.name}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
