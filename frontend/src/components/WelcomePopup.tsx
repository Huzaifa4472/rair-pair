"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useState } from "react";

const STORAGE_KEY = "rare-pair-welcome-seen";
const VOUCHER_CODE = "WELCOMEHERE";

export default function WelcomePopup() {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let seen = true;
    try {
      seen = window.localStorage.getItem(STORAGE_KEY) === "true";
    } catch {
      seen = true;
    }
    if (seen) return;

    const timer = setTimeout(() => setOpen(true), 1200);
    return () => clearTimeout(timer);
  }, []);

  function close() {
    setOpen(false);
    try {
      window.localStorage.setItem(STORAGE_KEY, "true");
    } catch {
      // localStorage unavailable — popup will just show again next visit.
    }
  }

  function copyCode() {
    navigator.clipboard
      .writeText(VOUCHER_CODE)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      })
      .catch(() => {});
  }

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-charcoal/50 p-4"
          onClick={close}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-sm overflow-hidden rounded-3xl bg-cream shadow-[0_30px_80px_-20px_rgba(20,30,25,0.6)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative overflow-hidden bg-forest px-6 py-8 text-center">
              <div className="pointer-events-none absolute -top-10 right-[-15%] h-40 w-40 rounded-full bg-secondary/20 blur-3xl" />
              <button
                type="button"
                onClick={close}
                aria-label="Close"
                className="absolute right-3 top-3 rounded-full p-1.5 text-cream/70 transition-colors hover:bg-cream/10 hover:text-cream"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M6 6l12 12M18 6L6 18"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
              <p className="relative font-display text-[11px] uppercase tracking-[0.3em] text-secondary">
                New Here?
              </p>
              <p className="relative mt-2 font-display text-2xl uppercase tracking-tight text-cream">
                Welcome to Rare Pair
              </p>
              <p className="relative mt-2 text-sm text-cream/70">
                Take 10% off your first order, on us.
              </p>
            </div>

            <div className="p-6 text-center">
              <button
                type="button"
                onClick={copyCode}
                className="w-full rounded-xl border-2 border-dashed border-secondary/50 bg-secondary/10 px-4 py-3 font-display text-lg uppercase tracking-[0.2em] text-secondary transition-colors hover:bg-secondary/15"
              >
                {copied ? "Copied!" : VOUCHER_CODE}
              </button>
              <p className="mt-2 text-[11px] text-brown/50">
                Tap to copy &middot; Valid on your first order only
              </p>
              <Link
                href="/shop"
                onClick={close}
                className="mt-5 block w-full rounded-full bg-secondary px-6 py-3 font-display text-sm uppercase tracking-wide text-cream shadow-sm transition-all hover:scale-[1.02] hover:shadow-lg"
              >
                Start Shopping
              </Link>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
