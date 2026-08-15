"use client";

import { useCallback, useSyncExternalStore } from "react";

const STORAGE_KEY = "rare-pair-wishlist";
const listeners = new Set<() => void>();

function readStored(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeStored(next: string[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  listeners.forEach((listener) => listener());
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  window.addEventListener("storage", callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

// useSyncExternalStore compares snapshots by identity, so the parsed array has
// to stay the same object until the stored value actually changes.
const EMPTY: string[] = [];
let cachedRaw: string | null = null;
let cachedIds: string[] = EMPTY;

function idsSnapshot(): string[] {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedIds = raw ? readStored() : EMPTY;
  }
  return cachedIds;
}

/** Every wishlisted product id, in the order they were saved. */
export function useWishlistIds() {
  return useSyncExternalStore(subscribe, idsSnapshot, () => EMPTY);
}

export function useWishlist(id: string) {
  const liked = useSyncExternalStore(
    subscribe,
    () => readStored().includes(id),
    () => false,
  );

  const toggle = useCallback(() => {
    const current = readStored();
    const next = current.includes(id)
      ? current.filter((x) => x !== id)
      : [...current, id];
    writeStored(next);
  }, [id]);

  return { liked, toggle };
}
