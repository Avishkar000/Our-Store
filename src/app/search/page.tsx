import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { CATEGORIES } from "@/lib/constants";
import { listProducts } from "@/lib/queries";
import { card, input } from "@/lib/ui";

type SearchParams = Promise<{ q?: string; category?: string }>;
export const dynamic = "force-dynamic";

export default async function SearchPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const q = (params.q ?? "").trim().slice(0, 100);
  const category = CATEGORIES.find((item) => item.slug === params.category)?.slug;
  const products = await listProducts({ q, category });
  const title = category ? CATEGORIES.find((item) => item.slug === category)?.name : q ? `Search results for “${q}”` : "All listed items";

  return (
    <div className="grid gap-5 md:grid-cols-[220px_1fr]">
      <aside className={`${card} h-fit p-4`}>
        <h2 className="mb-3 font-bold text-[#18382d]">Categories</h2>
        <ul className="space-y-2 text-sm">
          <li><Link href="/search" className={!category ? "font-bold text-[#28634d]" : "text-slate-700 hover:text-[#28634d] hover:underline"}>All categories</Link></li>
          {CATEGORIES.map((item) => (
            <li key={item.slug}><Link href={`/search?category=${item.slug}`} className={category === item.slug ? "font-bold text-[#28634d]" : "text-slate-700 hover:text-[#28634d] hover:underline"}>{item.icon} {item.name}</Link></li>
          ))}
        </ul>
      </aside>
      <section className="space-y-4">
        <div className={`${card} flex flex-wrap items-center justify-between gap-3 p-4`}>
          <div>
            <h1 className="text-lg font-bold text-[#18382d]">{title}</h1>
            <p className="text-sm text-slate-500">{products.length} {products.length === 1 ? "listed item" : "listed items"}</p>
          </div>
          <form action="/search" className="flex gap-2">
            {category && <input type="hidden" name="category" value={category} />}
            <input name="q" defaultValue={q} placeholder="Type an item name" aria-label="Search item name" className={`${input} w-44`} />
            <button className="rounded-xl bg-subnav px-3 py-2.5 text-sm font-bold text-white transition hover:bg-nav">Search</button>
          </form>
        </div>
        {products.length === 0 ? (
          <div className={`${card} p-10 text-center`}>
            <p className="font-semibold text-slate-800">No matching items are listed yet.</p>
            <p className="mt-1 text-sm text-slate-500">Try another item name or browse a different category.</p>
            <Link href="/list-item" className="mt-3 inline-block text-sm font-bold text-[#28634d] hover:underline">List an item</Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        )}
      </section>
    </div>
  );
}
