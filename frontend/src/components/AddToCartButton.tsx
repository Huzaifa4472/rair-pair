"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/lib/useCart";
import type { SizeQuantity } from "@/lib/products";

export default function AddToCartButton({
  productId,
  sizes,
}: {
  productId: string;
  sizes: SizeQuantity[];
}) {
  const { items, add } = useCart();
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const soldOut = sizes.length === 0 || sizes.every((s) => s.quantity === 0);

  const inCart = selectedSize
    ? items.some((i) => i.productId === productId && i.size === selectedSize)
    : false;

  if (soldOut) {
    return (
      <div className="mt-8">
        <span className="inline-flex items-center gap-2 rounded-full border border-paper bg-beige px-6 py-3 font-display text-sm uppercase tracking-wide text-brown/50">
          Sold Out
        </span>
        <p className="mt-2 text-xs text-brown/50">
          This pair is no longer available — check the shop for similar styles.
        </p>
      </div>
    );
  }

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

  function handleAddToCart() {
    if (!selectedSize) {
      setError("Please select a size first.");
      return;
    }
    setError(null);
    add(productId, selectedSize);
  }

  return (
    <div className="mt-8">
      <p className="text-xs uppercase tracking-wide text-brown">Select Size</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {sizes.map((s) => {
          const sizeSoldOut = s.quantity === 0;
          const active = selectedSize === s.size;
          return (
            <button
              key={s.size}
              type="button"
              disabled={sizeSoldOut}
              title={sizeSoldOut ? "Sold out" : undefined}
              onClick={() => {
                setSelectedSize(s.size);
                setError(null);
              }}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium uppercase tracking-wide transition-colors ${
                sizeSoldOut
                  ? "cursor-not-allowed border-paper text-brown/30 line-through"
                  : active
                    ? "border-secondary bg-secondary text-cream"
                    : "border-paper text-charcoal hover:border-secondary"
              }`}
            >
              {s.size}
              {sizeSoldOut ? <span className="ml-1 normal-case">(Sold Out)</span> : null}
            </button>
          );
        })}
      </div>

      {error ? <p className="mt-2 text-xs text-secondary">{error}</p> : null}

      <motion.button
        onClick={handleAddToCart}
        whileTap={{ scale: 0.97 }}
        className="mt-4 w-full rounded-full bg-secondary px-6 py-3 font-display text-sm uppercase tracking-wide text-cream shadow-sm transition-all hover:scale-[1.02] hover:shadow-lg sm:w-auto"
      >
        Add to Cart
      </motion.button>
    </div>
  );
}
