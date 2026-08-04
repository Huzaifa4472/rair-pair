import type { Metadata } from "next";
import Link from "next/link";
import "../globals.css";
import { fontVariables } from "@/lib/fonts";

export const metadata: Metadata = {
  title: "Admin — Rare Pair",
  description: "Rare Pair admin dashboard.",
};

const navItems = [{ label: "Overview", href: "/admin" }];

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${fontVariables} h-full antialiased`}>
      <body className="flex min-h-full bg-cream font-sans text-charcoal">
        <aside className="w-56 shrink-0 border-r border-charcoal/10 bg-white px-4 py-6">
          <Link href="/admin" className="mb-8 block font-semibold tracking-tight">
            Rare Pair Admin
          </Link>
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-md px-3 py-2 text-sm font-medium text-charcoal/70 transition-colors hover:bg-charcoal/5 hover:text-charcoal"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>
        <main className="flex-1 px-8 py-6">{children}</main>
      </body>
    </html>
  );
}
