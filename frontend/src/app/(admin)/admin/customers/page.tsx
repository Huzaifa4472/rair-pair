"use client";

import { useEffect, useMemo, useState } from "react";
import AdminModal from "@/components/AdminModal";
import Loader from "@/components/Loader";
import { formatPrice } from "@/lib/products";
import { formatDate } from "@/lib/orders";
import { customersService, type CustomerDetail, type CustomerSummary } from "@/services/customers.service";
import { ApiError } from "@/services/http";

const orderStatusStyles: Record<string, string> = {
  Pending: "bg-brown text-cream",
  Processing: "bg-secondary text-cream",
  Shipped: "bg-olive text-cream",
  Delivered: "bg-forest text-cream",
};

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<CustomerSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const [viewingCustomer, setViewingCustomer] = useState<CustomerDetail | null>(null);
  const [viewingLoading, setViewingLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    customersService
      .list()
      .then((data) => {
        if (!cancelled) setCustomers(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof ApiError ? err.message : "Failed to load customers");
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
    if (!query) return customers;
    return customers.filter(
      (c) => c.name.toLowerCase().includes(query) || c.email.toLowerCase().includes(query),
    );
  }, [customers, search]);

  async function openCustomer(email: string) {
    setViewingLoading(true);
    setError(null);
    try {
      const detail = await customersService.get(email);
      setViewingCustomer(detail);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load customer");
    } finally {
      setViewingLoading(false);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl uppercase tracking-tight text-forest">
            Customers
          </h1>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-brown">
            {filtered.length} of {customers.length} customers
          </p>
        </div>
      </div>

      {error ? (
        <p className="mt-4 rounded-lg bg-secondary/10 px-3 py-2 text-sm text-secondary">{error}</p>
      ) : null}

      <div className="mt-6 rounded-2xl border border-paper bg-beige p-4">
        <div className="relative max-w-sm">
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
            placeholder="Search customers..."
            className="w-full rounded-full border border-paper bg-cream py-2 pl-9 pr-4 text-sm text-charcoal shadow-sm outline-none transition-colors placeholder:text-brown/40 focus:border-secondary focus:ring-2 focus:ring-secondary/20"
          />
        </div>
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-paper bg-beige">
        <table className="w-full min-w-[680px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-paper text-left text-xs uppercase tracking-wide text-brown/70">
              <th className="px-5 py-3 font-medium">Customer</th>
              <th className="px-3 py-3 font-medium">Contact</th>
              <th className="px-3 py-3 text-right font-medium">Orders</th>
              <th className="px-3 py-3 text-right font-medium">Total Spent</th>
              <th className="px-3 py-3 font-medium">Last Order</th>
              <th className="px-5 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((customer) => (
              <tr key={customer.email} className="border-b border-paper/60 last:border-0">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-forest font-display text-xs text-cream">
                      {customer.name
                        .split(" ")
                        .map((part) => part[0])
                        .join("")
                        .slice(0, 2)}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-medium text-charcoal">{customer.name}</p>
                      <p className="truncate text-xs text-brown/60">{customer.city}</p>
                    </div>
                  </div>
                </td>
                <td className="px-3 py-3">
                  <p className="text-xs text-brown">{customer.email}</p>
                  <p className="text-xs text-brown/60">{customer.phone}</p>
                </td>
                <td className="px-3 py-3 text-right text-charcoal">{customer.orderCount}</td>
                <td className="px-3 py-3 text-right font-medium text-charcoal">
                  {formatPrice(customer.totalSpent)}
                </td>
                <td className="px-3 py-3 text-brown">{formatDate(customer.lastOrderDate)}</td>
                <td className="px-5 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => openCustomer(customer.email)}
                    disabled={viewingLoading}
                    className="rounded-full border border-paper bg-cream px-3 py-1.5 text-xs font-medium text-charcoal shadow-sm transition-colors hover:border-forest hover:text-forest disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    View
                  </button>
                </td>
              </tr>
            ))}

            {!loading && filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-sm text-brown/60">
                  No customers match this search.
                </td>
              </tr>
            ) : null}

            {loading ? (
              <tr>
                <td colSpan={6} className="px-5 py-8">
                  <Loader label="Loading customers" size="sm" className="py-2" />
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      {viewingCustomer ? (
        <AdminModal title={viewingCustomer.name} onClose={() => setViewingCustomer(null)}>
          <div className="flex flex-wrap gap-2">
            <a
              href={`tel:${viewingCustomer.phone.replace(/\s+/g, "")}`}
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
              {viewingCustomer.phone}
            </a>
            <a
              href={`mailto:${viewingCustomer.email}`}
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
              {viewingCustomer.email}
            </a>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3 text-xs text-brown">
            <div>
              <p className="uppercase tracking-wide text-brown/60">Orders</p>
              <p className="mt-0.5 font-display text-lg text-forest">
                {viewingCustomer.orderCount}
              </p>
            </div>
            <div>
              <p className="uppercase tracking-wide text-brown/60">Total Spent</p>
              <p className="mt-0.5 font-display text-lg text-forest">
                {formatPrice(viewingCustomer.totalSpent)}
              </p>
            </div>
            <div>
              <p className="uppercase tracking-wide text-brown/60">City</p>
              <p className="mt-0.5 text-sm text-charcoal">{viewingCustomer.city}</p>
            </div>
          </div>

          <div className="mt-4 border-t border-paper pt-4">
            <p className="text-xs uppercase tracking-wide text-brown/60">Order History</p>
            <div className="mt-2 flex flex-col gap-2">
              {viewingCustomer.orders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between rounded-lg border border-paper bg-cream px-3 py-2 text-sm"
                >
                  <div>
                    <p className="font-medium text-charcoal">{order.orderNumber}</p>
                    <p className="text-xs text-brown/60">{formatDate(order.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-medium shadow-sm ${orderStatusStyles[order.status]}`}
                    >
                      {order.status}
                    </span>
                    <span className="font-medium text-charcoal">{formatPrice(order.total)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </AdminModal>
      ) : null}
    </div>
  );
}
