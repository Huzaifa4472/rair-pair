import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import "../globals.css";
import { fontVariables } from "@/lib/fonts";
import { AuthProvider } from "@/context/AuthContext";

export const metadata: Metadata = {
  title: "Sign In — Rare Pair",
  description: "Access your Rare Pair account.",
};

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${fontVariables} h-full antialiased`}>
      <body className="relative flex min-h-full flex-col items-center justify-center gap-6 overflow-hidden bg-cream px-4 py-6 font-sans text-charcoal">
        <AuthProvider verifyOnMount={false}>
          <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-secondary/15 blur-[100px]" />
          <div className="pointer-events-none absolute bottom-[-15%] right-[-10%] h-80 w-80 rounded-full bg-olive/15 blur-[100px]" />

          <div className="relative flex w-full max-w-4xl flex-col items-center gap-5">
            <div className="flex w-full items-center justify-between gap-3 rounded-2xl bg-forest px-4 py-3 shadow-[0_12px_30px_-8px_rgba(41,66,52,0.5)] sm:px-6">
              <Link href="/" className="flex items-center gap-3">
                <Image
                  src="/logo.png"
                  alt="Rare Pair"
                  width={64}
                  height={64}
                  className="h-14 w-14 drop-shadow-md"
                  priority
                />
                <span className="font-display text-2xl uppercase tracking-tight text-cream">
                  Rare-<span className="text-secondary">-Pair</span>
                </span>
              </Link>

              <Link
                href="/shop"
                className="group inline-flex shrink-0 items-center gap-1.5 rounded-full bg-cream/10 px-4 py-2 font-display text-xs uppercase tracking-wide text-cream transition-colors hover:bg-secondary hover:text-cream"
              >
                Continue as Guest
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="transition-transform group-hover:translate-x-0.5"
                >
                  <path
                    d="M5 12h14M13 6l6 6-6 6"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </Link>
            </div>

            <main className="w-full">{children}</main>
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}
