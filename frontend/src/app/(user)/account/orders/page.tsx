import type { Metadata } from "next";
import AccountGuard from "@/components/AccountGuard";
import AccountOrders from "@/components/AccountOrders";
import AccountTabs from "@/components/AccountTabs";
import Reveal from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Your Orders — Rare Pair",
  description: "Track every pair you've ordered from Rare Pair.",
};

export default function AccountOrdersPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <Reveal>
        <p className="font-display text-xs uppercase tracking-[0.3em] text-secondary">
          Your Account
        </p>
        <h1 className="mt-2 font-display text-4xl uppercase tracking-tight text-forest sm:text-5xl">
          Past Orders
        </h1>
      </Reveal>
      <Reveal delay={0.05} className="mt-8">
        <AccountTabs />
      </Reveal>
      <Reveal delay={0.1} className="mt-8">
        <AccountGuard>
          <AccountOrders />
        </AccountGuard>
      </Reveal>
    </div>
  );
}
