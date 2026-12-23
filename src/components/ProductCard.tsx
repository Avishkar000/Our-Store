import Link from "next/link";
import { categoryName, formatPrice } from "@/lib/constants";
import type { ProductListItem } from "@/lib/queries";

export function ProductCard({ product }: { product: ProductListItem }) {
  return (
    <Link
      href={`/products/${product.id}`}
      className="group flex flex-col rounded-2xl border border-[#e0e9e1] bg-white p-3.5 shadow-[0_3px_14px_rgba(24,56,45,0.035)] transition duration-200 hover:-translate-y-1 hover:border-[#9dbca5] hover:shadow-[0_12px_28px_rgba(24,56,45,0.10)]"
    >
      <div className="grid aspect-square w-full place-items-center overflow-hidden rounded-xl bg-[#f1f6ef]">
        {product.thumbnail ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.thumbnail} alt={product.title} className="h-full w-full object-contain transition duration-300 group-hover:scale-105" />
        ) : (
          <span className="text-5xl" aria-hidden="true">📦</span>
        )}
      </div>
      <h3 className="mt-3 line-clamp-2 text-sm font-semibold text-[#274637] transition group-hover:text-[#28634d]">{product.title}</h3>
      <p className="mt-1 text-xs text-slate-500">{categoryName(product.category)}</p>
      <p className="mt-auto pt-2 text-lg font-extrabold text-[#18382d]">{formatPrice(product.price)}</p>
      <p className="text-xs text-slate-500">Listed by {product.sellerName}</p>
      {product.stock <= 0 ? (
        <p className="mt-1 text-xs font-semibold text-red-600">Out of stock</p>
      ) : product.stock <= 5 ? (
        <p className="mt-1 text-xs font-semibold text-orange-600">Only {product.stock} left</p>
      ) : null}
    </Link>
  );
}
