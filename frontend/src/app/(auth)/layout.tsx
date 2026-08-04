import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import "../globals.css";
import { fontVariables } from "@/lib/fonts";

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
      <body className="flex min-h-full flex-col items-center justify-center gap-8 bg-cream px-4 py-16 font-sans text-charcoal">
        <Link href="/" className="flex items-center gap-2">
          <Image src="/logo.png" alt="Rare Pair" width={40} height={40} priority />
        </Link>
        <main className="w-full max-w-sm">{children}</main>
      </body>
    </html>
  );
}
