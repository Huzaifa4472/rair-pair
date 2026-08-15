"use client";

import { motion } from "framer-motion";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import Loader from "@/components/Loader";
import ProductCard from "@/components/ProductCard";
import Reveal from "@/components/Reveal";
import { categories, type Product } from "@/lib/products";
import { productsService } from "@/services/products.service";
import { ApiError } from "@/services/http";

function isCategory(value: string | null): value is (typeof categories)[number] {
  return categories.includes(value as (typeof categories)[number]);
}

export default function ShopGrid() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category");
  const [active, setActive] = useState<(typeof categories)[number]>(
    isCategory(categoryParam) ? categoryParam : "All",
  );
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    productsService
      .list()
      .then((data) => {
        if (!cancelled) setProducts(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof ApiError ? err.message : "Failed to load products");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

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

      {error ? (
        <p className="mb-6 rounded-lg bg-secondary/10 px-3 py-2 text-sm text-secondary">{error}</p>
      ) : null}

      {loading ? (
        <Loader label="Loading pairs" />
      ) : filtered.length ? (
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
