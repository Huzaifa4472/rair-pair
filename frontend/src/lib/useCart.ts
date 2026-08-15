"use client";

import { useCallback, useSyncExternalStore } from "react";

const STORAGE_KEY = "rare-pair-cart";
const listeners = new Set<() => void>();

export type CartItem = { productId: string; size: string };

let cache: CartItem[] = [];
let hydrated = false;

function loadFromStorage(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartItem =>
        !!item &&
        typeof item === "object" &&
        typeof (item as CartItem).productId === "string" &&
        typeof (item as CartItem).size === "string",
    );
  } catch {
    return [];
  }
}

function getSnapshot(): CartItem[] {
  if (typeof window === "undefined") return cache;
  if (!hydrated) {
    cache = loadFromStorage();
    hydrated = true;
  }
  return cache;
}

function getServerSnapshot(): CartItem[] {
  return cache;
}

function writeStored(next: CartItem[]) {
  cache = next;
  hydrated = true;
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }
  listeners.forEach((listener) => listener());
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  const onStorage = () => {
    cache = loadFromStorage();
    callback();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

export function useCart() {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const add = useCallback((productId: string, size: string) => {
    const current = getSnapshot();
    const exists = current.some((i) => i.productId === productId && i.size === size);
    if (!exists) writeStored([...current, { productId, size }]);
  }, []);

  const remove = useCallback((productId: string, size: string) => {
    writeStored(getSnapshot().filter((i) => !(i.productId === productId && i.size === size)));
  }, []);

  const clear = useCallback(() => writeStored([]), []);

  return { items, add, remove, clear, count: items.length };
}
