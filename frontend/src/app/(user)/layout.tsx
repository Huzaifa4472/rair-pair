import type { Metadata } from "next";
import "../globals.css";
import { fontVariables } from "@/lib/fonts";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ChatBot from "@/components/ChatBot";
import WelcomePopup from "@/components/WelcomePopup";
import { AuthProvider } from "@/context/AuthContext";

export const metadata: Metadata = {
  title: "Rare Pair — Thrifted Sneakers, Authenticated",
  description:
    "Rare Pair is a curated thrift shop for secondhand sneakers. Hand-picked, authenticated, and priced fair.",
  openGraph: {
    title: "Rare Pair — Thrifted Sneakers, Authenticated",
    description:
      "Rare Pair is a curated thrift shop for secondhand sneakers. Hand-picked, authenticated, and priced fair.",
    images: ["/logoBg.png"],
  },
};

export default function UserLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${fontVariables} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-cream font-sans text-charcoal">
        <AuthProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <ChatBot />
          <WelcomePopup />
        </AuthProvider>
      </body>
    </html>
  );
}
