"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatPrice } from "@/lib/products";
import { ordersService, type Order } from "@/services/orders.service";

const SEEN_SINCE_KEY = "rare-pair-admin-orders-seen-since";
const POLL_INTERVAL_MS = 30000;

function readSeenSince(): number {
  if (typeof window === "undefined") return Date.now();
  const stored = window.localStorage.getItem(SEEN_SINCE_KEY);
  return stored ? Number(stored) : Date.now();
}

function timeAgo(iso: string): string {
  const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export default function AdminNotifications() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [seenSince, setSeenSince] = useState(readSeenSince);
  const [open, setOpen] = useState(false);
  const [displayedOrders, setDisplayedOrders] = useState<Order[]>([]);

  useEffect(() => {
    let cancelled = false;
    function load() {
      ordersService
        .list()
        .then((data) => {
          if (!cancelled) setOrders(data);
        })
        .catch(() => {});
    }
    load();
    const interval = setInterval(load, POLL_INTERVAL_MS);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  const newOrders = orders.filter((o) => new Date(o.createdAt).getTime() > seenSince);

  function toggleOpen() {
    setOpen((prev) => {
      const next = !prev;
      if (next) {
        setDisplayedOrders(newOrders);
        const now = Date.now();
        window.localStorage.setItem(SEEN_SINCE_KEY, String(now));
        setSeenSince(now);
      }
      return next;
    });
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={toggleOpen}
        aria-label="Notifications"
        aria-expanded={open}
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
        {newOrders.length > 0 ? (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-secondary px-1 text-[9px] font-semibold text-cream">
            {newOrders.length > 9 ? "9+" : newOrders.length}
          </span>
        ) : null}
      </button>

      {open ? (
        <>
          <button
            type="button"
            aria-label="Close notifications"
            className="fixed inset-0 z-10 cursor-default"
            onClick={() => setOpen(false)}
          />
          <div className="absolute right-0 top-full z-20 mt-2 w-80 rounded-2xl border border-paper bg-cream shadow-[0_20px_50px_-15px_rgba(20,30,25,0.35)]">
            <div className="flex items-center justify-between border-b border-paper px-4 py-3">
              <p className="font-display text-xs uppercase tracking-wide text-forest">
                New Orders
              </p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="text-brown/50 transition-colors hover:text-charcoal"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto">
              {displayedOrders.length === 0 ? (
                <p className="px-4 py-6 text-center text-xs text-brown/50">
                  No new orders right now.
                </p>
              ) : (
                displayedOrders.map((order) => (
                  <Link
                    key={order.id}
                    href="/admin/orders"
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between gap-3 border-b border-paper/60 px-4 py-3 text-sm transition-colors last:border-0 hover:bg-beige"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-charcoal">{order.customerName}</p>
                      <p className="text-xs text-brown/60">
                        {order.orderNumber} &middot; {timeAgo(order.createdAt)}
                      </p>
                    </div>
                    <span className="shrink-0 font-display text-xs text-secondary">
                      {formatPrice(order.total)}
                    </span>
                  </Link>
                ))
              )}
            </div>

            <Link
              href="/admin/orders"
              onClick={() => setOpen(false)}
              className="block border-t border-paper px-4 py-2.5 text-center text-xs font-medium uppercase tracking-wide text-secondary transition-colors hover:bg-beige"
            >
              View All Orders
            </Link>
          </div>
        </>
      ) : null}
    </div>
  );
}
