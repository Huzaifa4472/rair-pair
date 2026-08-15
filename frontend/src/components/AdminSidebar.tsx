"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";

type NavChild = { label: string; href: string };

type NavItem = {
  label: string;
  href: string;
  icon: React.ReactNode;
  children?: NavChild[];
};

const navItems: NavItem[] = [
  {
    label: "Overview",
    href: "/admin",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <rect x="3" y="3" width="8" height="8" rx="2" stroke="currentColor" strokeWidth="1.6" />
        <rect x="13" y="3" width="8" height="8" rx="2" stroke="currentColor" strokeWidth="1.6" />
        <rect x="3" y="13" width="8" height="8" rx="2" stroke="currentColor" strokeWidth="1.6" />
        <rect x="13" y="13" width="8" height="8" rx="2" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    ),
  },
  {
    label: "Products",
    href: "/admin/products",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path d="M3 8l9-5 9 5-9 5-9-5z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M3 8v8l9 5 9-5V8" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    ),
    children: [
      { label: "Product List", href: "/admin/products" },
      { label: "Add Product", href: "/admin/products/new" },
      { label: "Bulk Import", href: "/admin/products/bulk-import" },
    ],
  },
  {
    label: "Orders",
    href: "/admin/orders",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M9 8h6M9 12h6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    label: "Customers",
    href: "/admin/customers",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <circle cx="9" cy="8" r="3" stroke="currentColor" strokeWidth="1.6" />
        <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    label: "Vouchers",
    href: "/admin/vouchers",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path
          d="M3 10.5V6a2 2 0 012-2h14a2 2 0 012 2v4.5a2 2 0 000 4V19a2 2 0 01-2 2H5a2 2 0 01-2-2v-4.5a2 2 0 000-4z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path d="M9 4v16" stroke="currentColor" strokeWidth="1.6" strokeDasharray="2 2" />
      </svg>
    ),
  },
  {
    label: "Messages",
    href: "/admin/messages",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.6" />
        <path
          d="M4 6.5l8 6.2 8-6.2"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
];

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      className={`transition-transform duration-200 ${open ? "rotate-90" : ""}`}
    >
      <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [openLabel, setOpenLabel] = useState<string | null>(null);

  async function handleLogout() {
    await logout();
    router.push("/login");
  }

  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col gap-8 overflow-y-auto bg-forest px-5 py-6">
      <Link href="/admin" className="flex items-center gap-2.5">
        <Image src="/logo.png" alt="Rare Pair" width={36} height={36} className="h-9 w-9" />
        <span className="font-display text-sm uppercase tracking-tight text-cream">
          Rare-<span className="text-secondary">-Pair</span>
        </span>
      </Link>

      <nav className="flex flex-col gap-1">
        <p className="px-3 text-[10px] uppercase tracking-widest text-cream/40">Menu</p>
        {navItems.map((item) => {
          const active = pathname === item.href;

          if (!item.children?.length) {
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2 font-display text-xs uppercase tracking-wide transition-colors ${
                  active
                    ? "bg-secondary text-cream shadow-sm"
                    : "text-cream/70 hover:bg-cream/10 hover:text-cream"
                }`}
              >
                {item.icon}
                {item.label}
              </Link>
            );
          }

          const childActive = item.children.some((c) => pathname === c.href);
          const isOpen = openLabel === item.label || childActive;

          return (
            <div key={item.href}>
              <button
                type="button"
                onClick={() => setOpenLabel((prev) => (prev === item.label ? null : item.label))}
                aria-expanded={isOpen}
                className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 font-display text-xs uppercase tracking-wide transition-colors ${
                  childActive
                    ? "bg-secondary text-cream shadow-sm"
                    : "text-cream/70 hover:bg-cream/10 hover:text-cream"
                }`}
              >
                {item.icon}
                <span className="flex-1 text-left">{item.label}</span>
                <ChevronIcon open={isOpen} />
              </button>

              {isOpen ? (
                <div className="mt-1 flex flex-col gap-0.5 border-l border-cream/10 pl-4">
                  {item.children.map((child) => {
                    const childIsActive = pathname === child.href;
                    return (
                      <Link
                        key={child.href}
                        href={child.href}
                        className={`rounded-lg px-3 py-1.5 text-[11px] uppercase tracking-wide transition-colors ${
                          childIsActive
                            ? "text-secondary"
                            : "text-cream/60 hover:bg-cream/10 hover:text-cream"
                        }`}
                      >
                        {child.label}
                      </Link>
                    );
                  })}
                </div>
              ) : null}
            </div>
          );
        })}
      </nav>

      <div className="mt-auto flex items-center gap-2.5 rounded-xl bg-cream/10 px-3 py-2.5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary font-display text-xs text-cream">
          {user?.name?.[0]?.toUpperCase() ?? "A"}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-medium text-cream">{user?.name ?? "Admin"}</p>
          <p className="truncate text-[11px] text-cream/50">{user?.email ?? ""}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          aria-label="Logout"
          className="shrink-0 rounded-full p-1.5 text-cream/50 transition-colors hover:text-secondary"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path
              d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </aside>
  );
}
