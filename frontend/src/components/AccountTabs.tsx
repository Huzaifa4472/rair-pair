"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/account", label: "Profile" },
  { href: "/account/orders", label: "My Orders" },
  { href: "/wishlist", label: "Wishlist" },
];

export default function AccountTabs() {
  const pathname = usePathname();

  return (
    <div className="flex flex-wrap gap-2">
      {tabs.map((tab) => {
        const active = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`rounded-full px-4 py-2 font-display text-xs uppercase tracking-wide transition-colors ${
              active
                ? "bg-forest text-cream"
                : "bg-beige text-brown hover:bg-paper hover:text-forest"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
