import type { Metadata } from "next";
import CheckoutFlow from "@/components/CheckoutFlow";
import Reveal from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Checkout — Rare Pair",
  description: "Complete your order with Rare Pair.",
};

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <Reveal>
        <p className="font-display text-xs uppercase tracking-[0.3em] text-secondary">
          Checkout
        </p>
        <h1 className="mt-2 font-display text-4xl uppercase tracking-tight text-forest sm:text-5xl">
          Almost There
        </h1>
      </Reveal>
      <Reveal delay={0.1} className="mt-10">
        <CheckoutFlow />
      </Reveal>
    </div>
  );
}
