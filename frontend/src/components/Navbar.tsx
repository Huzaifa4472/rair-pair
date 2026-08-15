"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/lib/useCart";
import { useAuth } from "@/context/AuthContext";
import AccountMenu, { accountLinks } from "./AccountMenu";

const links = [
  { href: "/shop", label: "Shop" },
  { href: "/about", label: "About" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { scrollY } = useScroll();
  const { count } = useCart();
  const { user, status, logout } = useAuth();
  const router = useRouter();

  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 16);
  });

  async function handleLogout() {
    await logout();
    setMenuOpen(false);
    router.push("/");
  }

  return (
    <div className="pointer-events-none sticky top-0 z-50 flex justify-center px-3 pt-3 sm:px-6 sm:pt-4">
      <motion.header
        initial={{ maxWidth: 1152, paddingTop: 12, paddingBottom: 12 }}
        animate={{
          maxWidth: scrolled ? 880 : 1152,
          paddingTop: scrolled ? 8 : 12,
          paddingBottom: scrolled ? 8 : 12,
        }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-auto w-full rounded-2xl border border-cream/10 bg-forest/90 px-5 shadow-[0_8px_30px_rgba(20,30,25,0.25)] backdrop-blur-xl"
      >
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <motion.div
              whileHover={{ rotate: -8, scale: 1.08 }}
              transition={{ duration: 0.2 }}
            >
              <Image
                src="/logo.png"
                alt="Rare Pair"
                width={48}
                height={48}
                className="h-10 w-10 drop-shadow-md sm:h-11 sm:w-11"
                priority
              />
            </motion.div>
            <span className="font-display text-base uppercase tracking-tight text-cream sm:text-lg">
              Rare-<span className="text-secondary">-Pair</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-7 font-display text-sm uppercase tracking-wide text-cream/70 sm:flex">
            {links.map((link) => (
              <Link key={link.href} href={link.href} className="group relative py-1">
                <span className="transition-colors group-hover:text-secondary">
                  {link.label}
                </span>
                <span className="absolute inset-x-0 -bottom-0.5 h-px scale-x-0 bg-secondary transition-transform duration-300 ease-out group-hover:scale-x-100" />
              </Link>
            ))}
            <Link href="/cart" aria-label="Cart" className="relative flex items-center text-cream/80 transition-colors hover:text-secondary">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path
                  d="M3 4h2l2.4 12.2a2 2 0 0 0 2 1.8h7.6a2 2 0 0 0 2-1.6L21 8H6"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="9.5" cy="20.5" r="1.4" fill="currentColor" />
                <circle cx="17" cy="20.5" r="1.4" fill="currentColor" />
              </svg>
              {count > 0 ? (
                <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-secondary text-[10px] font-semibold text-cream">
                  {count}
                </span>
              ) : null}
            </Link>
            {status === "authenticated" && user ? (
              <AccountMenu />
            ) : status !== "loading" ? (
              <Link href="/login" aria-label="Account" className="text-cream/80 transition-colors hover:text-secondary">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="8" r="3.4" stroke="currentColor" strokeWidth="1.6" />
                  <path
                    d="M4.5 20c1.2-3.8 4.3-6 7.5-6s6.3 2.2 7.5 6"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              </Link>
            ) : null}
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}>
              <Link
                href="/shop"
                className="rounded-full bg-secondary px-4 py-2 font-display text-xs uppercase tracking-wide text-cream shadow-sm transition-shadow hover:shadow-md"
              >
                Shop Now
              </Link>
            </motion.div>
          </nav>

          <div className="flex items-center gap-4 sm:hidden">
            <Link href="/cart" aria-label="Cart" className="relative flex items-center text-cream/80">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path
                  d="M3 4h2l2.4 12.2a2 2 0 0 0 2 1.8h7.6a2 2 0 0 0 2-1.6L21 8H6"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="9.5" cy="20.5" r="1.4" fill="currentColor" />
                <circle cx="17" cy="20.5" r="1.4" fill="currentColor" />
              </svg>
              {count > 0 ? (
                <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-secondary text-[10px] font-semibold text-cream">
                  {count}
                </span>
              ) : null}
            </Link>

            <button
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Toggle menu"
              className="relative flex h-9 w-9 flex-col items-center justify-center gap-1.5"
            >
              <motion.span
                animate={menuOpen ? { rotate: 45, y: 6 } : { rotate: 0, y: 0 }}
                className="h-px w-5 bg-cream"
              />
              <motion.span
                animate={menuOpen ? { opacity: 0 } : { opacity: 1 }}
                className="h-px w-5 bg-cream"
              />
              <motion.span
                animate={menuOpen ? { rotate: -45, y: -6 } : { rotate: 0, y: 0 }}
                className="h-px w-5 bg-cream"
              />
            </button>
          </div>
        </div>

        <AnimatePresence>
          {menuOpen ? (
            <motion.nav
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="overflow-hidden sm:hidden"
            >
              <div className="flex flex-col gap-1 pb-2 pt-4 font-display text-sm uppercase tracking-wide text-cream/80">
                {links.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className="rounded-lg px-2 py-2.5 transition-colors hover:bg-cream/10 hover:text-secondary"
                  >
                    {link.label}
                  </Link>
                ))}
                {status === "authenticated" && user ? (
                  <>
                    <div className="mt-2 border-t border-cream/10 px-2 pb-1 pt-3 text-[11px] normal-case tracking-normal text-cream/50">
                      Signed in as <span className="text-cream/80">{user.name}</span>
                    </div>
                    {accountLinks(user.role === "admin").map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setMenuOpen(false)}
                        className="rounded-lg px-2 py-2.5 transition-colors hover:bg-cream/10 hover:text-secondary"
                      >
                        {link.label}
                      </Link>
                    ))}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="rounded-lg px-2 py-2.5 text-left transition-colors hover:bg-cream/10 hover:text-secondary"
                    >
                      Logout
                    </button>
                  </>
                ) : status !== "loading" ? (
                  <Link
                    href="/login"
                    onClick={() => setMenuOpen(false)}
                    className="rounded-lg px-2 py-2.5 transition-colors hover:bg-cream/10 hover:text-secondary"
                  >
                    Login
                  </Link>
                ) : null}
              </div>
            </motion.nav>
          ) : null}
        </AnimatePresence>
      </motion.header>
    </div>
  );
}
