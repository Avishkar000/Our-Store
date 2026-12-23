import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-14 bg-subnav text-sm text-emerald-50/80">
      <div className="mx-auto grid max-w-7xl gap-7 px-4 py-9 sm:grid-cols-3">
        <div>
          <h3 className="mb-2 font-extrabold text-white">Marketly</h3>
          <p>Discover items listed by local shopkeepers and order directly.</p>
        </div>
        <div>
          <h3 className="mb-2 font-bold text-white">Shop</h3>
          <Link href="/search" className="transition hover:text-accent hover:underline">Browse listed items</Link>
        </div>
        <div>
          <h3 className="mb-2 font-bold text-white">Sell</h3>
          <Link href="/list-item" className="transition hover:text-accent hover:underline">List your own item</Link>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-emerald-100/60">
        © {new Date().getFullYear()} Marketly. Cash on Delivery only.
      </div>
    </footer>
  );
}
