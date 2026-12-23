import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { CATEGORIES } from "@/lib/constants";
import { listProducts } from "@/lib/queries";
import { btnBuy, card, sectionTitle } from "@/lib/ui";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const products = await listProducts({ limit: 24 });

  return (
    <div className="space-y-10">
      <section className="overflow-hidden rounded-3xl bg-linear-to-br from-nav via-subnav to-[#32664f] text-white shadow-[0_18px_40px_rgba(21,59,46,0.16)]">
        <div className="grid items-center gap-7 p-7 md:grid-cols-[1fr_auto] md:p-11">
          <div>
            <p className="inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-accent">
              Your neighbourhood marketplace
            </p>
            <h1 className="mt-4 max-w-2xl text-3xl font-extrabold leading-tight tracking-tight md:text-5xl">
              Find great items from the shops around you.
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-6 text-emerald-50/85 md:text-base">
              Create a Seller Account to list your items or a Customer Account to keep your orders together. Guest Cash on Delivery checkout is still available.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/search" className={btnBuy}>Browse listed items</Link>
              <Link href="/auth/sign-up" className="inline-flex items-center rounded-xl border border-white/40 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10">
                Create an account
              </Link>
            </div>
          </div>
          <div className="hidden min-w-52 rounded-3xl border border-white/15 bg-white/10 p-7 text-center shadow-inner md:block">
            <div className="mx-auto grid h-20 w-20 place-items-center rounded-2xl bg-accent text-4xl">🏪</div>
            <p className="mt-4 text-base font-bold">Local shops, one place</p>
            <p className="mt-1 text-xs text-emerald-50/75">Only seller-submitted listings</p>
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
            <Link key={category.slug} href={`/search?category=${category.slug}`} className={`${card} group flex items-center gap-3 p-4 transition hover:-translate-y-0.5 hover:border-[#9dbca5] hover:shadow-md`}>
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#edf6e8] text-2xl">{category.icon}</span>
              <span className="text-sm font-semibold text-[#274637] transition group-hover:text-[#28634d]">{category.name}</span>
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
          <Link href="/search" className="text-sm font-bold text-[#28634d] hover:underline">View all items →</Link>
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
          <div key={item.title} className={`${card} p-5 transition hover:-translate-y-0.5 hover:shadow-md`}>
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#edf6e8] text-2xl">{item.icon}</span>
            <h3 className="mt-3 font-bold text-[#18382d]">{item.title}</h3>
            <p className="mt-1 text-sm text-slate-600">{item.text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
