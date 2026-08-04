"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useCart } from "@/lib/useCart";

export default function AddToCartButton({ productId }: { productId: string }) {
  const { ids, add } = useCart();
  const inCart = ids.includes(productId);

  if (inCart) {
    return (
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <span className="flex flex-1 items-center justify-center gap-2 rounded-full border border-secondary/40 bg-secondary/10 px-6 py-3 font-display text-sm uppercase tracking-wide text-secondary sm:flex-none">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path
              d="M3 8.5l3 3 7-7"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Added to Cart
        </span>
        <Link
          href="/cart"
          className="flex flex-1 items-center justify-center rounded-full bg-secondary px-6 py-3 font-display text-sm uppercase tracking-wide text-cream shadow-sm transition-all hover:scale-[1.02] hover:shadow-lg sm:flex-none"
        >
          View Cart
        </Link>
      </div>
    );
  }

  return (
    <motion.button
      onClick={() => add(productId)}
      whileTap={{ scale: 0.97 }}
      className="mt-8 w-full rounded-full bg-secondary px-6 py-3 font-display text-sm uppercase tracking-wide text-cream shadow-sm transition-all hover:scale-[1.02] hover:shadow-lg sm:w-auto"
    >
      Add to Cart
    </motion.button>
  );
}
