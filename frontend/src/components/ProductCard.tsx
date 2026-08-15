"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import {
  formatPrice,
  formatSizes,
  getProductMedia,
  totalQuantity,
  type Condition,
  type Product,
} from "@/lib/products";
import { useWishlist } from "@/lib/useWishlist";
import ImageCarousel from "./ImageCarousel";

const conditionDot: Record<Condition, string> = {
  "Like New": "bg-secondary",
  Excellent: "bg-secondary/80",
  Good: "bg-secondary/55",
  Fair: "bg-secondary/35",
};

export default function ProductCard({
  product,
}: {
  product: Product;
  index?: number;
}) {
  const { liked, toggle } = useWishlist(product.id);
  const discount = product.originalPrice
    ? Math.round(100 - (product.price / product.originalPrice) * 100)
    : null;
  const soldOut = totalQuantity(product) === 0;

  return (
    <motion.div
      whileHover={{ y: -6, scale: 1.015 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="group"
    >
      <Link
        href={`/shop/${product.slug}`}
        className="flex flex-col overflow-hidden rounded-3xl bg-cream shadow-[0_2px_10px_-2px_rgba(41,66,52,0.12)] transition-shadow duration-300 hover:shadow-[0_20px_40px_-12px_rgba(41,66,52,0.28)] focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
      >
        <div className="relative aspect-square overflow-hidden">
          <ImageCarousel
            slides={getProductMedia(product)}
            className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.06]"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-transparent" />
          {soldOut ? (
            <div className="pointer-events-none absolute inset-0 bg-charcoal/40" />
          ) : null}

          {soldOut ? (
            <span className="absolute left-3 top-3 rounded-full bg-charcoal/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-cream shadow-sm">
              Sold Out
            </span>
          ) : discount ? (
            <span className="absolute left-3 top-3 rounded-full bg-secondary px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-cream shadow-sm">
              -{discount}%
            </span>
          ) : null}

          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggle();
            }}
            aria-label={liked ? "Remove from wishlist" : "Save to wishlist"}
            aria-pressed={liked}
            className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-cream/90 shadow-sm transition-transform hover:scale-110 active:scale-95"
          >
            <motion.svg
              animate={liked ? { scale: [1, 1.25, 1] } : { scale: 1 }}
              transition={{ duration: 0.3 }}
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill={liked ? "currentColor" : "none"}
              className={liked ? "text-secondary" : "text-forest/60"}
            >
              <path
                d="M12 21s-7.5-4.6-10-9.3C.5 8 2 4 6 4c2 0 3.5 1.2 4.5 2.7C11.5 5.2 13 4 15 4c4 0 5.5 4 4 7.7C19.5 16.4 12 21 12 21z"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
            </motion.svg>
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-1.5 p-5">
          <p className="flex items-center gap-1.5 text-xs uppercase tracking-widest text-olive">
            {product.brand}
            <span className="text-brown/30">&middot;</span>
            <span className="rounded-full bg-beige px-1.5 py-0.5 text-[10px] tracking-wide text-brown/80">
              {product.gender}
            </span>
          </p>
          <h3 className="font-display text-base uppercase leading-tight text-forest">
            {product.name}
          </h3>
          <p className="flex items-center gap-1.5 text-xs text-brown/70">
            {product.colorway} &middot; Size {formatSizes(product)}
            <span className="mx-0.5 text-brown/30">&middot;</span>
            <span className={`h-1.5 w-1.5 rounded-full ${conditionDot[product.condition]}`} />
            {product.condition}
          </p>
          <div className="mt-auto flex flex-wrap items-baseline gap-x-2 gap-y-0.5 pt-3">
            <span className="font-display text-lg tabular-nums text-secondary">
              {formatPrice(product.price)}
            </span>
            {product.originalPrice ? (
              <span className="text-sm tabular-nums text-brown/40 line-through">
                {formatPrice(product.originalPrice)}
              </span>
            ) : null}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
