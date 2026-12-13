import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-12 bg-subnav text-sm text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:grid-cols-3">
        <div>
          <h3 className="mb-2 font-semibold text-white">Marketly</h3>
          <p>Discover items listed by local shopkeepers and order directly.</p>
        </div>
        <div>
          <h3 className="mb-2 font-semibold text-white">Shop</h3>
          <Link href="/search" className="hover:underline">Browse listed items</Link>
        </div>
        <div>
          <h3 className="mb-2 font-semibold text-white">Sell</h3>
          <Link href="/list-item" className="hover:underline">List your own item</Link>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} Marketly. Cash on Delivery only.
      </div>
    </footer>
  );
}
