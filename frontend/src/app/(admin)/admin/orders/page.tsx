"use client";

import { useEffect, useMemo, useState } from "react";
import AdminModal from "@/components/AdminModal";
import Loader from "@/components/Loader";
import { formatPrice } from "@/lib/products";
import { formatDate } from "@/lib/orders";
import { ordersService, type Order, type OrderStatus } from "@/services/orders.service";
import { ApiError } from "@/services/http";

const statuses: OrderStatus[] = ["Pending", "Processing", "Shipped", "Delivered"];

const statusStyles: Record<OrderStatus, string> = {
  Pending: "bg-brown text-cream",
  Processing: "bg-secondary text-cream",
  Shipped: "bg-olive text-cream",
  Delivered: "bg-forest text-cream",
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [viewingOrder, setViewingOrder] = useState<Order | null>(null);

  useEffect(() => {
    let cancelled = false;
    ordersService
      .list()
      .then((data) => {
        if (!cancelled) setOrders(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof ApiError ? err.message : "Failed to load orders");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== "All" && order.status !== statusFilter) return false;
      if (
        query &&
        !order.orderNumber.toLowerCase().includes(query) &&
        !order.customerName.toLowerCase().includes(query)
      )
        return false;
      return true;
    });
  }, [orders, statusFilter, search]);

  async function updateStatus(id: string, status: OrderStatus) {
    const previous = orders;
    setOrders((list) => list.map((o) => (o.id === id ? { ...o, status } : o)));
    try {
      await ordersService.updateStatus(id, status);
    } catch (err) {
      setOrders(previous);
      setError(err instanceof ApiError ? err.message : "Failed to update order status");
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl uppercase tracking-tight text-forest">Orders</h1>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-brown">
            {filtered.length} of {orders.length} orders
          </p>
        </div>
      </div>

      {error ? (
        <p className="mt-4 rounded-lg bg-secondary/10 px-3 py-2 text-sm text-secondary">{error}</p>
      ) : null}

      <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-paper bg-beige p-4 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="relative min-w-[200px] flex-1">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-brown/40">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
              <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.6" />
              <path d="M20 20l-4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order # or customer..."
            className="w-full rounded-full border border-paper bg-cream py-2 pl-9 pr-4 text-sm text-charcoal shadow-sm outline-none transition-colors placeholder:text-brown/40 focus:border-secondary focus:ring-2 focus:ring-secondary/20"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-full border border-paper bg-cream px-4 py-2 text-sm font-medium text-charcoal shadow-sm outline-none transition-colors focus:border-secondary focus:ring-2 focus:ring-secondary/20"
        >
          <option value="All">All Statuses</option>
          {statuses.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-paper bg-beige">
        <table className="w-full min-w-[760px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-paper text-left text-xs uppercase tracking-wide text-brown/70">
              <th className="px-5 py-3 font-medium">Order</th>
              <th className="px-3 py-3 font-medium">Customer</th>
              <th className="px-3 py-3 font-medium">Contact</th>
              <th className="px-3 py-3 font-medium">Items</th>
              <th className="px-3 py-3 font-medium">Payment</th>
              <th className="px-3 py-3 text-right font-medium">Total</th>
              <th className="px-3 py-3 font-medium">Status</th>
              <th className="px-5 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((order) => {
              const itemCount = order.items.reduce((sum, i) => sum + i.quantity, 0);
              return (
                <tr key={order.id} className="border-b border-paper/60 last:border-0">
                  <td className="px-5 py-3 font-medium text-charcoal">{order.orderNumber}</td>
                  <td className="px-3 py-3">
                    <p className="text-charcoal">{order.customerName}</p>
                    <p className="text-xs text-brown/60">{order.city}</p>
                    <p className="text-xs text-brown/60">{formatDate(order.createdAt)}</p>
                  </td>
                  <td className="px-3 py-3">
                    <p className="text-xs text-brown">{order.email}</p>
                    <p className="text-xs text-brown/60">{order.phone}</p>
                  </td>
                  <td className="px-3 py-3 text-brown">{itemCount}</td>
                  <td className="px-3 py-3 text-brown">
                    {order.payment === "bank" ? "Bank Transfer" : "Cash on Delivery"}
                  </td>
                  <td className="px-3 py-3 text-right font-medium text-charcoal">
                    {formatPrice(order.total)}
                  </td>
                  <td className="px-3 py-3">
                    <select
                      value={order.status}
                      onChange={(e) => updateStatus(order.id, e.target.value as OrderStatus)}
                      className={`rounded-full border-0 px-2.5 py-1 text-xs font-medium shadow-sm outline-none ${statusStyles[order.status]}`}
                    >
                      {statuses.map((s) => (
                        <option key={s} value={s} className="bg-cream text-charcoal">
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setViewingOrder(order)}
                      className="rounded-full border border-paper bg-cream px-3 py-1.5 text-xs font-medium text-charcoal shadow-sm transition-colors hover:border-forest hover:text-forest"
                    >
                      View
                    </button>
                  </td>
                </tr>
              );
            })}

            {!loading && filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-5 py-10 text-center text-sm text-brown/60">
                  No orders match these filters.
                </td>
              </tr>
            ) : null}

            {loading ? (
              <tr>
                <td colSpan={8} className="px-5 py-8">
                  <Loader label="Loading orders" size="sm" className="py-2" />
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      {viewingOrder ? (
        <AdminModal title={viewingOrder.orderNumber} onClose={() => setViewingOrder(null)}>
          <div className="flex items-center justify-between">
            <p className="font-medium text-charcoal">{viewingOrder.customerName}</p>
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-medium shadow-sm ${statusStyles[viewingOrder.status]}`}
            >
              {viewingOrder.status}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <a
              href={`tel:${viewingOrder.phone.replace(/\s+/g, "")}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-paper bg-cream px-3 py-1.5 text-xs font-medium text-charcoal shadow-sm transition-colors hover:border-secondary hover:text-secondary"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                <path
                  d="M4 5c0 8.3 6.7 15 15 15l2-3.5-5-2-1.5 2A12.6 12.6 0 019 12.5L11 11 9 6 5.5 4 4 5z"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
              </svg>
              {viewingOrder.phone}
            </a>
            <a
              href={`mailto:${viewingOrder.email}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-paper bg-cream px-3 py-1.5 text-xs font-medium text-charcoal shadow-sm transition-colors hover:border-secondary hover:text-secondary"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.6" />
                <path
                  d="M4 6.5l8 6.2 8-6.2"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              {viewingOrder.email}
            </a>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 text-xs text-brown">
            <div>
              <p className="uppercase tracking-wide text-brown/60">Date</p>
              <p className="mt-0.5 text-sm text-charcoal">{formatDate(viewingOrder.createdAt)}</p>
            </div>
            <div>
              <p className="uppercase tracking-wide text-brown/60">Payment</p>
              <p className="mt-0.5 text-sm text-charcoal">
                {viewingOrder.payment === "bank" ? "Bank Transfer" : "Cash on Delivery"}
              </p>
            </div>
            <div className="col-span-2">
              <p className="uppercase tracking-wide text-brown/60">Shipping To</p>
              <p className="mt-0.5 text-sm text-charcoal">
                {viewingOrder.address ? `${viewingOrder.address}, ` : ""}
                {viewingOrder.city}
              </p>
            </div>
          </div>

          <div className="mt-4 border-t border-paper pt-4">
            <p className="text-xs uppercase tracking-wide text-brown/60">Items</p>
            <div className="mt-2 flex flex-col gap-2">
              {viewingOrder.items.map((item) => (
                <div
                  key={`${item.product}-${item.size}`}
                  className="flex items-center justify-between text-sm"
                >
                  <span className="text-charcoal">
                    {item.name}{" "}
                    <span className="text-brown/60">
                      (Size {item.size}) &times;{item.quantity}
                    </span>
                  </span>
                  <span className="font-medium text-charcoal">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-paper pt-3 text-xs text-brown/60">
              <span>Delivery</span>
              <span>{formatPrice(viewingOrder.deliveryFee)}</span>
            </div>
            <div className="mt-1 flex items-center justify-between font-display text-sm uppercase tracking-wide text-forest">
              <span>Total</span>
              <span>{formatPrice(viewingOrder.total)}</span>
            </div>
          </div>
        </AdminModal>
      ) : null}
    </div>
  );
}
