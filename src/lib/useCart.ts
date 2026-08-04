"use client";

import { useCallback, useSyncExternalStore } from "react";

const STORAGE_KEY = "rare-pair-cart";
const listeners = new Set<() => void>();

let cache: string[] = [];
let hydrated = false;

function loadFromStorage(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function getSnapshot(): string[] {
  if (typeof window === "undefined") return cache;
  if (!hydrated) {
    cache = loadFromStorage();
    hydrated = true;
  }
  return cache;
}

function getServerSnapshot(): string[] {
  return cache;
}

function writeStored(next: string[]) {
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
  const ids = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const add = useCallback((id: string) => {
    const current = getSnapshot();
    if (!current.includes(id)) writeStored([...current, id]);
  }, []);

  const remove = useCallback((id: string) => {
    writeStored(getSnapshot().filter((x) => x !== id));
  }, []);

  const clear = useCallback(() => writeStored([]), []);

  return { ids, add, remove, clear, count: ids.length };
}
