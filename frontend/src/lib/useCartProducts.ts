"use client";

import { useEffect, useState } from "react";
import { useCart } from "./useCart";
import type { Product } from "./products";
import { productsService } from "@/services/products.service";

export type CartLineItem = {
  product: Product;
  size: string;
};

export function useCartProducts() {
  const { items: cartItems } = useCart();
  const [catalog, setCatalog] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    productsService
      .list()
      .then((data) => {
        if (!cancelled) setCatalog(data);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const byId = new Map(catalog.map((p) => [p.id, p]));
  const items: CartLineItem[] = cartItems
    .map((item) => {
      const product = byId.get(item.productId);
      return product ? { product, size: item.size } : null;
    })
    .filter((line): line is CartLineItem => Boolean(line));

  return { items, loading };
}
