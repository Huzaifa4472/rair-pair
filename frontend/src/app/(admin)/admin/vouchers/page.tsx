"use client";

import { useMemo, useState } from "react";
import AdminModal from "@/components/AdminModal";
import { formatPrice } from "@/lib/products";

type DiscountType = "percentage" | "fixed";

type Voucher = {
  id: string;
  code: string;
  type: DiscountType;
  value: number;
  minOrderValue: number | null;
  maxUses: number | null;
  usedCount: number;
  expiresAt: string | null;
  active: boolean;
  description: string;
};

type VoucherStatus = "Active" | "Expired" | "Disabled";

const statusStyles: Record<VoucherStatus, string> = {
  Active: "bg-forest text-cream",
  Expired: "bg-brown text-cream",
  Disabled: "bg-charcoal/10 text-charcoal/60",
};

// Sample vouchers for preview — no promotions backend exists yet, wire this
// up to a real vouchers table/API and drop the seed data below.
const initialVouchers: Voucher[] = [
  {
    id: "v1",
    code: "WELCOME10",
    type: "percentage",
    value: 10,
    minOrderValue: null,
    maxUses: null,
    usedCount: 34,
    expiresAt: null,
    active: true,
    description: "First-order discount for new customers.",
  },
  {
    id: "v2",
    code: "RARE500",
    type: "fixed",
    value: 500,
    minOrderValue: 5000,
    maxUses: 100,
    usedCount: 62,
    expiresAt: "2026-09-30",
    active: true,
    description: "Flat PKR 500 off orders above PKR 5,000.",
  },
  {
    id: "v3",
    code: "EIDSALE20",
    type: "percentage",
    value: 20,
    minOrderValue: 3000,
    maxUses: 200,
    usedCount: 200,
    expiresAt: "2026-04-15",
    active: true,
    description: "Eid promotion — fully redeemed.",
  },
  {
    id: "v4",
    code: "FRIENDS15",
    type: "percentage",
    value: 15,
    minOrderValue: null,
    maxUses: null,
    usedCount: 8,
    expiresAt: null,
    active: false,
    description: "Referral code, paused for now.",
  },
];

const inputClasses =
  "mt-1 w-full rounded-lg border border-paper bg-cream px-3 py-2 text-sm text-charcoal shadow-sm placeholder:text-brown/40 outline-none transition-colors focus:border-secondary focus:ring-2 focus:ring-secondary/20";
const labelClasses = "text-xs uppercase tracking-wide text-brown";

type VoucherForm = {
  code: string;
  type: DiscountType;
  value: string;
  minOrderValue: string;
  maxUses: string;
  expiresAt: string;
  description: string;
  active: boolean;
};

const emptyForm: VoucherForm = {
  code: "",
  type: "percentage",
  value: "",
  minOrderValue: "",
  maxUses: "",
  expiresAt: "",
  description: "",
  active: true,
};

function generateCode() {
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `RARE${suffix}`;
}

function getVoucherStatus(voucher: Voucher): VoucherStatus {
  if (!voucher.active) return "Disabled";
  if (voucher.expiresAt && new Date(voucher.expiresAt) < new Date()) return "Expired";
  if (voucher.maxUses !== null && voucher.usedCount >= voucher.maxUses) return "Expired";
  return "Active";
}

function formatDiscount(voucher: Voucher) {
  return voucher.type === "percentage" ? `${voucher.value}% off` : `${formatPrice(voucher.value)} off`;
}

function formatExpiry(value: string | null) {
  if (!value) return "No expiry";
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function AdminVouchersPage() {
  const [vouchers, setVouchers] = useState<Voucher[]>(initialVouchers);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");

  const [editingVoucher, setEditingVoucher] = useState<Voucher | null>(null);
  const [form, setForm] = useState<VoucherForm | null>(null);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return vouchers.filter((v) => {
      if (statusFilter !== "All" && getVoucherStatus(v) !== statusFilter) return false;
      if (query && !v.code.toLowerCase().includes(query)) return false;
      return true;
    });
  }, [vouchers, statusFilter, search]);

  function openCreate() {
    setEditingVoucher(null);
    setForm({ ...emptyForm, code: generateCode() });
  }

  function openEdit(voucher: Voucher) {
    setEditingVoucher(voucher);
    setForm({
      code: voucher.code,
      type: voucher.type,
      value: String(voucher.value),
      minOrderValue: voucher.minOrderValue !== null ? String(voucher.minOrderValue) : "",
      maxUses: voucher.maxUses !== null ? String(voucher.maxUses) : "",
      expiresAt: voucher.expiresAt ?? "",
      description: voucher.description,
      active: voucher.active,
    });
  }

  function closeModal() {
    setEditingVoucher(null);
    setForm(null);
  }

  function save() {
    if (!form || !form.code.trim() || !form.value.trim()) return;
    const payload = {
      code: form.code.trim().toUpperCase(),
      type: form.type,
      value: Number(form.value) || 0,
      minOrderValue: form.minOrderValue.trim() ? Number(form.minOrderValue) : null,
      maxUses: form.maxUses.trim() ? Number(form.maxUses) : null,
      expiresAt: form.expiresAt.trim() ? form.expiresAt : null,
      description: form.description.trim(),
      active: form.active,
    };

    if (editingVoucher) {
      setVouchers((list) =>
        list.map((v) => (v.id === editingVoucher.id ? { ...v, ...payload } : v)),
      );
    } else {
      setVouchers((list) => [
        { id: `local-${Date.now()}`, usedCount: 0, ...payload },
        ...list,
      ]);
    }
    closeModal();
  }

  function toggleActive(id: string) {
    setVouchers((list) => list.map((v) => (v.id === id ? { ...v, active: !v.active } : v)));
  }

  function deleteVoucher(id: string) {
    setVouchers((list) => list.filter((v) => v.id !== id));
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl uppercase tracking-tight text-forest">
            Vouchers
          </h1>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-brown">
            {filtered.length} of {vouchers.length} vouchers
            <span className="rounded-full bg-charcoal/5 px-2 py-0.5 text-[10px] uppercase tracking-wide text-brown/50">
              Session only — not saved to a backend
            </span>
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="rounded-full bg-secondary px-5 py-2.5 font-display text-xs uppercase tracking-wide text-cream shadow-sm transition-all hover:scale-[1.02] hover:shadow-lg"
        >
          + Create Voucher
        </button>
      </div>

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
            placeholder="Search voucher codes..."
            className="w-full rounded-full border border-paper bg-cream py-2 pl-9 pr-4 text-sm text-charcoal shadow-sm outline-none transition-colors placeholder:text-brown/40 focus:border-secondary focus:ring-2 focus:ring-secondary/20"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-full border border-paper bg-cream px-4 py-2 text-sm font-medium text-charcoal shadow-sm outline-none transition-colors focus:border-secondary focus:ring-2 focus:ring-secondary/20"
        >
          <option value="All">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Expired">Expired</option>
          <option value="Disabled">Disabled</option>
        </select>
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-paper bg-beige">
        <table className="w-full min-w-[820px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-paper text-left text-xs uppercase tracking-wide text-brown/70">
              <th className="px-5 py-3 font-medium">Code</th>
              <th className="px-3 py-3 font-medium">Discount</th>
              <th className="px-3 py-3 font-medium">Min. Order</th>
              <th className="px-3 py-3 font-medium">Usage</th>
              <th className="px-3 py-3 font-medium">Expires</th>
              <th className="px-3 py-3 font-medium">Status</th>
              <th className="px-5 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((voucher) => {
              const status = getVoucherStatus(voucher);
              return (
                <tr key={voucher.id} className="border-b border-paper/60 last:border-0">
                  <td className="px-5 py-3">
                    <p className="font-display text-sm tracking-wide text-charcoal">
                      {voucher.code}
                    </p>
                    {voucher.description ? (
                      <p className="max-w-[220px] truncate text-xs text-brown/60">
                        {voucher.description}
                      </p>
                    ) : null}
                  </td>
                  <td className="px-3 py-3 text-brown">{formatDiscount(voucher)}</td>
                  <td className="px-3 py-3 text-brown">
                    {voucher.minOrderValue !== null ? formatPrice(voucher.minOrderValue) : "—"}
                  </td>
                  <td className="px-3 py-3 text-brown">
                    {voucher.usedCount}
                    {voucher.maxUses !== null ? ` / ${voucher.maxUses}` : ""}
                  </td>
                  <td className="px-3 py-3 text-brown">{formatExpiry(voucher.expiresAt)}</td>
                  <td className="px-3 py-3">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium shadow-sm ${statusStyles[status]}`}
                    >
                      {status}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => toggleActive(voucher.id)}
                        className="rounded-full border border-paper bg-cream px-3 py-1.5 text-xs font-medium text-charcoal shadow-sm transition-colors hover:border-secondary hover:text-secondary"
                      >
                        {voucher.active ? "Disable" : "Enable"}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(voucher)}
                        className="rounded-full border border-paper bg-cream px-3 py-1.5 text-xs font-medium text-charcoal shadow-sm transition-colors hover:border-forest hover:text-forest"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteVoucher(voucher.id)}
                        aria-label="Delete voucher"
                        className="rounded-full border border-paper bg-cream p-1.5 text-brown/60 shadow-sm transition-colors hover:border-charcoal/30 hover:text-charcoal"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                          <path
                            d="M4 7h16M9 7V5a1 1 0 011-1h4a1 1 0 011 1v2m2 0v13a1 1 0 01-1 1H8a1 1 0 01-1-1V7h10z"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}

            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-5 py-10 text-center text-sm text-brown/60">
                  No vouchers match these filters.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      {form ? (
        <AdminModal title={editingVoucher ? "Edit Voucher" : "Create Voucher"} onClose={closeModal}>
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className={labelClasses}>Code</label>
              <div className="mt-1 flex gap-2">
                <input
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                  placeholder="SUMMER20"
                  className="w-full rounded-lg border border-paper bg-cream px-3 py-2 font-display text-sm uppercase tracking-wide text-charcoal shadow-sm outline-none transition-colors focus:border-secondary focus:ring-2 focus:ring-secondary/20"
                />
                <button
                  type="button"
                  onClick={() => setForm({ ...form, code: generateCode() })}
                  className="shrink-0 rounded-lg border border-paper bg-beige px-3 py-2 text-xs font-medium text-charcoal shadow-sm transition-colors hover:border-secondary hover:text-secondary"
                >
                  Generate
                </button>
              </div>
            </div>

            <div>
              <label className={labelClasses}>Discount Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value as DiscountType })}
                className={`${inputClasses} bg-cream`}
              >
                <option value="percentage">Percentage</option>
                <option value="fixed">Fixed Amount (PKR)</option>
              </select>
            </div>
            <div>
              <label className={labelClasses}>
                {form.type === "percentage" ? "Value (%)" : "Value (PKR)"}
              </label>
              <input
                type="number"
                value={form.value}
                onChange={(e) => setForm({ ...form, value: e.target.value })}
                placeholder={form.type === "percentage" ? "20" : "500"}
                className={inputClasses}
              />
            </div>

            <div>
              <label className={labelClasses}>Min. Order Value (optional)</label>
              <input
                type="number"
                value={form.minOrderValue}
                onChange={(e) => setForm({ ...form, minOrderValue: e.target.value })}
                placeholder="e.g. 3000"
                className={inputClasses}
              />
            </div>
            <div>
              <label className={labelClasses}>Max Uses (optional)</label>
              <input
                type="number"
                value={form.maxUses}
                onChange={(e) => setForm({ ...form, maxUses: e.target.value })}
                placeholder="Unlimited"
                className={inputClasses}
              />
            </div>

            <div>
              <label className={labelClasses}>Expiry Date (optional)</label>
              <input
                type="date"
                value={form.expiresAt}
                onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
                className={inputClasses}
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 text-sm text-charcoal">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) => setForm({ ...form, active: e.target.checked })}
                  className="h-4 w-4 rounded border-paper accent-secondary"
                />
                Active
              </label>
            </div>

            <div className="col-span-2">
              <label className={labelClasses}>Description (optional)</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={2}
                placeholder="Internal note about this voucher..."
                className={`${inputClasses} resize-none`}
              />
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-2">
            <button
              type="button"
              onClick={closeModal}
              className="rounded-full border border-paper px-4 py-2 text-xs font-medium uppercase tracking-wide text-brown transition-colors hover:border-charcoal/30"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={save}
              disabled={!form.code.trim() || !form.value.trim()}
              className="rounded-full bg-secondary px-4 py-2 text-xs font-medium uppercase tracking-wide text-cream shadow-sm transition-all hover:scale-[1.02] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100 disabled:hover:shadow-sm"
            >
              {editingVoucher ? "Save Changes" : "Create Voucher"}
            </button>
          </div>
        </AdminModal>
      ) : null}
    </div>
  );
}
