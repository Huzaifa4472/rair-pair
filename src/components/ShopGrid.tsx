"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import ProductCard from "@/components/ProductCard";
import Reveal from "@/components/Reveal";
import { categories, products } from "@/lib/products";

export default function ShopGrid() {
  const [active, setActive] = useState<(typeof categories)[number]>("All");

  const filtered =
    active === "All" ? products : products.filter((p) => p.category === active);

  return (
    <div>
      <div className="mb-10 flex flex-wrap gap-2">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => setActive(category)}
            className={`relative rounded-full px-4 py-2 text-xs uppercase tracking-wide transition-colors ${
              active === category
                ? "text-cream"
                : "text-brown hover:text-secondary"
            }`}
          >
            {active === category ? (
              <motion.span
                layoutId="active-category-pill"
                className="absolute inset-0 rounded-full bg-secondary"
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
              />
            ) : (
              <span className="absolute inset-0 rounded-full border border-paper" />
            )}
            <span className="relative">{category}</span>
          </button>
        ))}
      </div>

      {filtered.length ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product, i) => (
            <Reveal key={product.id} delay={i * 0.05}>
              <ProductCard product={product} index={i} />
            </Reveal>
          ))}
        </div>
      ) : (
        <p className="text-brown/70">No pairs in this category right now.</p>
      )}
    </div>
  );
}
