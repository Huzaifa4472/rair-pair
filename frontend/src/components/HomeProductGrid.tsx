"use client";

import { useState } from "react";
import ProductCard from "@/components/ProductCard";
import Reveal from "@/components/Reveal";
import type { Product } from "@/lib/products";

const PAGE_SIZE = 12;

export default function HomeProductGrid({ products }: { products: Product[] }) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const visible = products.slice(0, visibleCount);

  return (
    <div>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {visible.map((product, i) => (
          <Reveal key={product.id} delay={(i % PAGE_SIZE) * 0.06}>
            <ProductCard product={product} index={i} />
          </Reveal>
        ))}
      </div>

      {visibleCount < products.length ? (
        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
            className="rounded-full border border-paper bg-cream px-6 py-3 font-display text-sm uppercase tracking-wide text-charcoal shadow-sm transition-colors hover:border-secondary hover:text-secondary"
          >
            Show More
          </button>
        </div>
      ) : null}
    </div>
  );
}
