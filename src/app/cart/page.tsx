import type { Metadata } from "next";
import CartView from "@/components/CartView";
import Reveal from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Your Cart — Rare Pair",
  description: "Review the pairs you've added before checking out.",
};

export default function CartPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <Reveal>
        <p className="font-display text-xs uppercase tracking-[0.3em] text-secondary">
          Your Cart
        </p>
        <h1 className="mt-2 font-display text-4xl uppercase tracking-tight text-forest sm:text-5xl">
          Ready To Cop
        </h1>
      </Reveal>
      <Reveal delay={0.1} className="mt-10">
        <CartView />
      </Reveal>
    </div>
  );
}
