import type { Metadata } from "next";
import "../globals.css";
import { fontVariables } from "@/lib/fonts";
import AdminSidebar from "@/components/AdminSidebar";
import AdminGuard from "@/components/AdminGuard";
import AdminTopbarUser from "@/components/AdminTopbarUser";
import AdminNotifications from "@/components/AdminNotifications";
import { AuthProvider } from "@/context/AuthContext";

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
        <AuthProvider>
          <AdminGuard>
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
                  <AdminNotifications />
                  <AdminTopbarUser />
                </div>
              </header>

              <main className="flex-1 overflow-y-auto px-8 py-8">{children}</main>
            </div>
          </AdminGuard>
        </AuthProvider>
      </body>
    </html>
  );
}
