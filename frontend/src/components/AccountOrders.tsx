"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Loader from "@/components/Loader";
import { formatPrice } from "@/lib/products";
import { ordersService, type Order, type OrderStatus } from "@/services/orders.service";
import { ApiError } from "@/services/http";

const statusStyles: Record<OrderStatus, string> = {
  Pending: "bg-brown text-cream",
  Processing: "bg-secondary text-cream",
  Shipped: "bg-olive text-cream",
  Delivered: "bg-forest text-cream",
};

const paymentLabels = { bank: "Bank Transfer", cod: "Cash on Delivery" };

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function AccountOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    ordersService
      .mine()
      .then((data) => {
        if (!cancelled) setOrders(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : "Failed to load your orders");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) return <Loader label="Loading orders" />;

  if (error) {
    return (
      <p className="rounded-2xl bg-secondary/10 px-4 py-3 text-sm text-secondary">{error}</p>
    );
  }

  if (!orders.length) {
    return (
      <div className="rounded-3xl bg-beige p-10 text-center">
        <h2 className="font-display text-xl uppercase tracking-tight text-forest">
          No orders yet
        </h2>
        <p className="mx-auto mt-2 max-w-sm text-sm text-brown/70">
          Orders you place with this email will show up here, with live delivery status.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-block rounded-full bg-secondary px-6 py-3 font-display text-xs uppercase tracking-wide text-cream shadow-sm transition-all hover:scale-[1.02] hover:shadow-lg"
        >
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {orders.map((order) => (
        <article key={order.id} className="rounded-3xl bg-beige p-6 sm:p-7">
          <header className="flex flex-wrap items-start justify-between gap-3 border-b border-paper pb-4">
            <div>
              <p className="font-display text-base uppercase tracking-tight text-forest">
                {order.orderNumber}
              </p>
              <p className="mt-1 text-xs text-brown/60">
                {formatDate(order.createdAt)} · {paymentLabels[order.payment]}
              </p>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-wide ${statusStyles[order.status]}`}
            >
              {order.status}
            </span>
          </header>

          <ul className="divide-y divide-paper/70">
            {order.items.map((item, index) => (
              <li
                key={`${order.id}-${index}`}
                className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
              >
                <span className="text-charcoal">
                  {item.name}
                  <span className="text-brown/60">
                    {" "}
                    · Size {item.size} · Qty {item.quantity}
                  </span>
                </span>
                <span className="text-brown">{formatPrice(item.price * item.quantity)}</span>
              </li>
            ))}
          </ul>

          <footer className="space-y-1.5 border-t border-paper pt-4 text-sm">
            <div className="flex items-center justify-between text-brown/70">
              <span>Delivery</span>
              <span>{formatPrice(order.deliveryFee)}</span>
            </div>
            {order.voucherCode ? (
              <div className="flex items-center justify-between text-brown/70">
                <span>Voucher</span>
                <span className="uppercase">{order.voucherCode}</span>
              </div>
            ) : null}
            <div className="flex items-center justify-between font-display text-sm uppercase text-forest">
              <span>Total</span>
              <span>{formatPrice(order.total)}</span>
            </div>
            <p className="pt-2 text-xs text-brown/60">
              Ships to {order.address ? `${order.address}, ` : ""}
              {order.city}
            </p>
          </footer>
        </article>
      ))}
    </div>
  );
}
