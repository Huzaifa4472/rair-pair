import type { Metadata } from "next";
import AccountTabs from "@/components/AccountTabs";
import Reveal from "@/components/Reveal";
import WishlistGrid from "@/components/WishlistGrid";

export const metadata: Metadata = {
  title: "Your Wishlist — Rare Pair",
  description: "The pairs you've saved for later.",
};

export default function WishlistPage() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <Reveal>
        <p className="font-display text-xs uppercase tracking-[0.3em] text-secondary">
          Your Account
        </p>
        <h1 className="mt-2 font-display text-4xl uppercase tracking-tight text-forest sm:text-5xl">
          Wishlist
        </h1>
      </Reveal>
      <Reveal delay={0.05} className="mt-8">
        <AccountTabs />
      </Reveal>
      <Reveal delay={0.1} className="mt-8">
        <WishlistGrid />
      </Reveal>
    </div>
  );
}
