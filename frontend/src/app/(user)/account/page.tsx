import type { Metadata } from "next";
import AccountGuard from "@/components/AccountGuard";
import AccountProfile from "@/components/AccountProfile";
import AccountTabs from "@/components/AccountTabs";
import Reveal from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Your Profile — Rare Pair",
  description: "Manage your Rare Pair account details and password.",
};

export default function AccountPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <Reveal>
        <p className="font-display text-xs uppercase tracking-[0.3em] text-secondary">
          Your Account
        </p>
        <h1 className="mt-2 font-display text-4xl uppercase tracking-tight text-forest sm:text-5xl">
          Profile
        </h1>
      </Reveal>
      <Reveal delay={0.05} className="mt-8">
        <AccountTabs />
      </Reveal>
      <Reveal delay={0.1} className="mt-8">
        <AccountGuard>
          <AccountProfile />
        </AccountGuard>
      </Reveal>
    </div>
  );
}
