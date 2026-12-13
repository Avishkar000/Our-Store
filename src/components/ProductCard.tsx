import Link from "next/link";
import { categoryName, formatPrice } from "@/lib/constants";
import type { ProductListItem } from "@/lib/queries";

export function ProductCard({ product }: { product: ProductListItem }) {
  return (
    <Link href={`/products/${product.id}`} className="group flex flex-col rounded-md border border-slate-200 bg-white p-3 transition hover:shadow-md">
      <div className="grid aspect-square w-full place-items-center overflow-hidden rounded bg-slate-100">
        {product.thumbnail ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.thumbnail} alt={product.title} className="h-full w-full object-contain transition group-hover:scale-105" />
        ) : (
          <span className="text-5xl" aria-hidden="true">📦</span>
        )}
      </div>
      <h3 className="mt-3 line-clamp-2 text-sm font-medium text-slate-800">{product.title}</h3>
      <p className="mt-1 text-xs text-slate-500">{categoryName(product.category)}</p>
      <p className="mt-auto pt-2 text-lg font-bold text-slate-900">{formatPrice(product.price)}</p>
      <p className="text-xs text-slate-500">Listed by {product.sellerName}</p>
      {product.stock <= 0 ? (
        <p className="mt-1 text-xs font-semibold text-red-600">Out of stock</p>
      ) : product.stock <= 5 ? (
        <p className="mt-1 text-xs font-semibold text-orange-600">Only {product.stock} left</p>
      ) : null}
    </Link>
  );
}
