import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderForm } from "@/components/OrderForm";
import { categoryName, formatPrice } from "@/lib/constants";
import { getProduct } from "@/lib/queries";
import { card } from "@/lib/ui";

export const dynamic = "force-dynamic";

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const product = await getProduct(id);
  if (!product) notFound();

  return (
    <div className="space-y-5">
      <nav className="text-sm text-slate-500">
        <Link href="/" className="hover:underline">Home</Link><span className="mx-2">›</span>
        <Link href={`/search?category=${product.category}`} className="hover:underline">{categoryName(product.category)}</Link><span className="mx-2">›</span>
        <span className="text-slate-700">{product.title}</span>
      </nav>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
        <section className={`${card} space-y-4 p-5`}>
          <div className="grid min-h-64 place-items-center overflow-hidden rounded-md bg-slate-50">
            {product.thumbnail ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={product.thumbnail} alt={product.title} className="max-h-[420px] w-full object-contain" />
            ) : <span className="text-7xl" aria-hidden="true">📦</span>}
          </div>
          <div>
            <p className="text-sm text-slate-500">{categoryName(product.category)} · Listed by {product.sellerName}</p>
            <h1 className="mt-2 text-2xl font-bold text-slate-900">{product.title}</h1>
            <p className="mt-3 text-3xl font-bold text-slate-900">{formatPrice(product.price)}</p>
          </div>
          <div className="border-t border-slate-200 pt-4">
            <h2 className="font-semibold text-slate-900">Item details</h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">{product.description || "The shopkeeper has not added a description."}</p>
          </div>
          <p className={`text-sm font-semibold ${product.stock > 0 ? "text-green-700" : "text-red-600"}`}>
            {product.stock > 0 ? `${product.stock} available` : "Out of stock"}
          </p>
        </section>
        <aside className="h-fit space-y-3">
          <OrderForm productId={product.id} stock={product.stock} price={product.price} />
          <div className={`${card} p-4 text-xs text-slate-500`}>
            Your name, delivery address and landmark are saved with the order so the seller can prepare delivery. No account is created.
          </div>
        </aside>
      </div>
    </div>
  );
}
