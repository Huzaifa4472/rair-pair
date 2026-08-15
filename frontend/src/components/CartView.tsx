"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import CartThumbnail from "@/components/CartThumbnail";
import Loader from "@/components/Loader";
import { formatPrice } from "@/lib/products";
import { useCart } from "@/lib/useCart";
import { useCartProducts } from "@/lib/useCartProducts";

export default function CartView() {
  const { remove } = useCart();
  const { items, loading } = useCartProducts();

  const subtotal = items.reduce((sum, { product }) => sum + product.price, 0);

  if (loading) {
    return <Loader label="Loading your cart" />;
  }

  if (items.length === 0) {
    return (
      <div className="rounded-3xl border border-paper bg-beige px-6 py-16 text-center">
        <p className="font-display text-lg uppercase tracking-tight text-forest">
          Your cart is empty
        </p>
        <p className="mt-2 text-sm text-brown">
          Every pair is one-of-one — go find one worth grabbing.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-block rounded-full bg-secondary px-6 py-3 font-display text-sm uppercase tracking-wide text-cream shadow-sm transition-all hover:scale-105 hover:shadow-lg"
        >
          Browse The Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.4fr_1fr]">
      <div className="space-y-4">
        <AnimatePresence initial={false}>
          {items.map(({ product, size }) => (
            <motion.div
              key={`${product.id}-${size}`}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
              className="flex items-center gap-4 rounded-2xl border border-paper bg-beige p-3 shadow-[0_1px_2px_rgba(38,38,38,0.06)]"
            >
              <Link
                href={`/shop/${product.slug}`}
                className="h-20 w-20 shrink-0 overflow-hidden rounded-xl"
              >
                <CartThumbnail product={product} />
              </Link>
              <div className="min-w-0 flex-1">
                <p className="text-xs uppercase tracking-widest text-olive">
                  {product.brand}
                </p>
                <Link
                  href={`/shop/${product.slug}`}
                  className="block truncate font-display text-sm uppercase tracking-tight text-forest hover:text-secondary"
                >
                  {product.name}
                </Link>
                <p className="mt-0.5 text-xs text-brown/70">
                  Size {size} &middot; {product.condition}
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-2">
                <span className="font-display text-sm text-secondary">
                  {formatPrice(product.price)}
                </span>
                <button
                  onClick={() => remove(product.id, size)}
                  aria-label={`Remove ${product.name} from cart`}
                  className="text-xs uppercase tracking-wide text-brown/50 transition-colors hover:text-secondary"
                >
                  Remove
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="h-fit rounded-2xl border border-paper bg-beige p-6">
        <h2 className="font-display text-sm uppercase tracking-wide text-forest">
          Order Summary
        </h2>
        <div className="mt-4 space-y-2 text-sm text-brown">
          <div className="flex justify-between">
            <span>
              {items.length} {items.length === 1 ? "pair" : "pairs"}
            </span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <div className="flex justify-between text-brown/60">
            <span>Delivery</span>
            <span>Calculated at checkout</span>
          </div>
        </div>
        <div className="mt-4 flex justify-between border-t border-paper pt-4 font-display text-base text-forest">
          <span>Total</span>
          <span>{formatPrice(subtotal)}</span>
        </div>
        <Link
          href="/checkout"
          className="mt-6 block w-full rounded-full bg-secondary px-6 py-3 text-center font-display text-sm uppercase tracking-wide text-cream shadow-sm transition-all hover:scale-[1.02] hover:shadow-lg"
        >
          Proceed to Checkout
        </Link>
      </div>
    </div>
  );
}
