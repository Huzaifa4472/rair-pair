import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-cream/10 bg-forest">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-display text-lg uppercase tracking-tight text-cream">
            Rare-<span className="text-secondary">-Pair</span>
          </p>
          <p className="mt-1 text-sm text-cream/50">
            Secondhand kicks, authenticated and hand-picked.
          </p>
        </div>
        <div className="flex gap-6 font-display text-sm uppercase tracking-wide text-cream/60">
          <Link href="/shop" className="hover:text-secondary">
            Shop
          </Link>
          <Link href="/about" className="hover:text-secondary">
            About
          </Link>
          <Link href="/faq" className="hover:text-secondary">
            FAQ
          </Link>
          <Link href="/contact" className="hover:text-secondary">
            Contact
          </Link>
        </div>
        <p className="text-xs text-cream/30">
          &copy; {new Date().getFullYear()} Rare Pair. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
