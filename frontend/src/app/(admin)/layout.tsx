import type { Metadata } from "next";
import "../globals.css";
import { fontVariables } from "@/lib/fonts";
import AdminSidebar from "@/components/AdminSidebar";

export const metadata: Metadata = {
  title: "Admin — Rare Pair",
  description: "Rare Pair admin dashboard.",
};

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${fontVariables} h-full antialiased`}>
      <body className="flex h-screen overflow-hidden bg-cream font-sans text-charcoal">
        <AdminSidebar />

        <div className="flex h-screen flex-1 flex-col overflow-hidden">
          <header className="sticky top-0 z-10 flex shrink-0 items-center justify-between gap-4 border-b border-paper/60 bg-cream/80 px-8 py-4 backdrop-blur">
            <div className="relative w-full max-w-sm">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-brown/40">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.6" />
                  <path d="M20 20l-4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              </span>
              <input
                type="search"
                placeholder="Search products, orders..."
                className="w-full rounded-full border border-paper bg-beige py-2 pl-9 pr-4 text-sm text-charcoal placeholder:text-brown/40 outline-none transition-colors focus:border-secondary"
              />
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Notifications"
                className="relative rounded-full border border-paper bg-beige p-2 text-brown transition-colors hover:border-secondary hover:text-secondary"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M6 10a6 6 0 1112 0c0 4 1.5 5.5 1.5 5.5H4.5S6 14 6 10z"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                  />
                  <path d="M10 19a2 2 0 004 0" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
                <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-secondary" />
              </button>

              <div className="flex items-center gap-2 rounded-full border border-paper bg-beige py-1 pl-1 pr-3">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-forest font-display text-xs text-cream">
                  A
                </div>
                <span className="text-sm font-medium text-charcoal">Admin</span>
              </div>
            </div>
          </header>

          <main className="flex-1 overflow-y-auto px-8 py-8">{children}</main>
        </div>
      </body>
    </html>
  );
}
