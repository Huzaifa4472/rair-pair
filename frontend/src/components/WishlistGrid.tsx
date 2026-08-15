"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Loader from "@/components/Loader";
import ProductCard from "@/components/ProductCard";
import { useWishlistIds } from "@/lib/useWishlist";
import type { Product } from "@/lib/products";
import { productsService } from "@/services/products.service";
import { ApiError } from "@/services/http";

export default function WishlistGrid() {
  const ids = useWishlistIds();
  const [catalog, setCatalog] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    productsService
      .list()
      .then((data) => {
        if (!cancelled) setCatalog(data);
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

  if (loading) return <Loader label="Loading wishlist" />;

  if (error) {
    return <p className="rounded-2xl bg-secondary/10 px-4 py-3 text-sm text-secondary">{error}</p>;
  }

  // Keep the saved order, and silently drop pairs that are gone from the shop.
  const byId = new Map(catalog.map((p) => [p.id, p]));
  const saved = ids.map((id) => byId.get(id)).filter((p): p is Product => Boolean(p));

  if (!saved.length) {
    return (
      <div className="rounded-3xl bg-beige p-10 text-center">
        <h2 className="font-display text-xl uppercase tracking-tight text-forest">
          Nothing saved yet
        </h2>
        <p className="mx-auto mt-2 max-w-sm text-sm text-brown/70">
          Tap the heart on any pair to keep it here for later.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-block rounded-full bg-secondary px-6 py-3 font-display text-xs uppercase tracking-wide text-cream shadow-sm transition-all hover:scale-[1.02] hover:shadow-lg"
        >
          Browse The Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {saved.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
