import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { CATEGORIES } from "@/lib/constants";
import { listProducts } from "@/lib/queries";
import { btnBuy, card, sectionTitle } from "@/lib/ui";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const products = await listProducts({ limit: 24 });

  return (
    <div className="space-y-9">
      <section className="overflow-hidden rounded-lg bg-linear-to-r from-subnav to-[#3a4b5f] text-white">
        <div className="grid items-center gap-6 p-7 md:grid-cols-[1fr_auto] md:p-10">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-accent">Your neighbourhood marketplace</p>
            <h1 className="mt-3 max-w-2xl text-3xl font-bold leading-tight md:text-4xl">Find items listed by local shopkeepers.</h1>
            <p className="mt-3 max-w-xl text-slate-300">Create a Seller Account to list your items or a Customer Account to keep your orders together. Guest Cash on Delivery checkout is still available.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/search" className={btnBuy}>Browse listed items</Link>
              <Link href="/auth/sign-up" className="inline-flex items-center rounded-md border border-white/50 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10">Create an account</Link>
            </div>
          </div>
          <div className="hidden rounded-xl border border-white/15 bg-white/10 p-7 text-center md:block">
            <div className="text-5xl">🏪</div>
            <p className="mt-3 text-sm font-semibold">Local shops, one place</p>
            <p className="mt-1 text-xs text-slate-300">Only seller-submitted listings</p>
          </div>
        </div>
      </section>

      <section>
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className={sectionTitle}>Shop by category</h2>
            <p className="mt-1 text-sm text-slate-500">Choose a category to see items that shopkeepers have listed.</p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {CATEGORIES.map((category) => (
            <Link key={category.slug} href={`/search?category=${category.slug}`} className={`${card} group flex items-center gap-3 p-4 transition hover:border-amber-400 hover:shadow-sm`}>
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-amber-50 text-2xl">{category.icon}</span>
              <span className="text-sm font-semibold text-slate-800 group-hover:text-amber-700">{category.name}</span>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className={sectionTitle}>Recently listed items</h2>
            <p className="mt-1 text-sm text-slate-500">Only items submitted by shopkeepers appear here.</p>
          </div>
          <Link href="/search" className="text-sm font-semibold text-blue-700 hover:underline">View all items →</Link>
        </div>
        {products.length === 0 ? (
          <div className={`${card} mt-4 p-10 text-center`}>
            <div className="text-4xl">🛍️</div>
            <p className="mt-3 font-semibold text-slate-800">No items have been listed yet.</p>
            <p className="mt-1 text-sm text-slate-500">Be the first shopkeeper to add an item to the marketplace.</p>
            <Link href="/auth/sign-up" className={`${btnBuy} mt-4`}>Create a seller account</Link>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        )}
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        {[
          { icon: "🛒", title: "Browse real listings", text: "No pre-filled or sample products are shown." },
          { icon: "👤", title: "Separate accounts", text: "Choose a Seller Account or Customer Account." },
          { icon: "💵", title: "Cash on Delivery", text: "Pay in cash only after your item is delivered." },
        ].map((item) => (
          <div key={item.title} className={`${card} p-5`}>
            <span className="text-2xl">{item.icon}</span>
            <h3 className="mt-2 font-semibold text-slate-900">{item.title}</h3>
            <p className="mt-1 text-sm text-slate-600">{item.text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
