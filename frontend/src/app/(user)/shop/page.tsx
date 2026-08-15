import type { Metadata } from "next";
import { Suspense } from "react";
import Reveal from "@/components/Reveal";
import ShopGrid from "@/components/ShopGrid";

export const metadata: Metadata = {
  title: "Shop — Rare Pair",
  description: "Browse authenticated thrifted sneakers at Rare Pair.",
};

export default function ShopPage() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <Reveal className="mb-10">
        <p className="font-display text-xs uppercase tracking-[0.3em] text-secondary">
          The Rack
        </p>
        <h1 className="mt-2 font-display text-4xl uppercase tracking-tight text-forest sm:text-5xl">
          Shop All Pairs
        </h1>
        <p className="mt-3 max-w-xl text-brown">
          Every pair listed is real, in-hand, and ready to ship. One of each
          size &mdash; once it&rsquo;s gone, it&rsquo;s gone.
        </p>
      </Reveal>
      <Suspense fallback={null}>
        <ShopGrid />
      </Suspense>
    </div>
  );
}
