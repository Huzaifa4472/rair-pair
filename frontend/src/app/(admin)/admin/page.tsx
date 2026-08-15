"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatPrice } from "@/lib/products";
import { productsService } from "@/services/products.service";
import { ordersService, type OrderStatus } from "@/services/orders.service";

// Sample data for preview — no orders/analytics backend exists yet, replace
// with real monthly aggregates once those are wired up.
const monthlySales = [
  { month: "Mar", revenue: 96000, units: 9 },
  { month: "Apr", revenue: 124000, units: 12 },
  { month: "May", revenue: 111000, units: 10 },
  { month: "Jun", revenue: 148000, units: 14 },
  { month: "Jul", revenue: 167500, units: 16 },
  { month: "Aug", revenue: 189500, units: 18 },
];

const trafficData = [
  { month: "Mar", visits: 1200, conversion: 2.1 },
  { month: "Apr", visits: 1450, conversion: 2.4 },
  { month: "May", visits: 1380, conversion: 2.2 },
  { month: "Jun", visits: 1670, conversion: 2.6 },
  { month: "Jul", visits: 1825, conversion: 2.9 },
  { month: "Aug", visits: 2040, conversion: 3.1 },
];

const orderStatusMeta: { status: OrderStatus; colorClass: string }[] = [
  { status: "Pending", colorClass: "bg-brown" },
  { status: "Processing", colorClass: "bg-secondary" },
  { status: "Shipped", colorClass: "bg-olive" },
  { status: "Delivered", colorClass: "bg-forest" },
];

function pctChange(curr: number, prev: number) {
  if (!prev) return 0;
  return ((curr - prev) / prev) * 100;
}

const current = monthlySales[monthlySales.length - 1];
const previous = monthlySales[monthlySales.length - 2];
const revenueGrowth = pctChange(current.revenue, previous.revenue);
const unitsGrowth = pctChange(current.units, previous.units);
const avgOrderValue = current.revenue / current.units;
const avgOrderValuePrev = previous.revenue / previous.units;
const aovGrowth = pctChange(avgOrderValue, avgOrderValuePrev);

const trafficCurrent = trafficData[trafficData.length - 1];
const trafficPrevious = trafficData[trafficData.length - 2];
const visitsGrowth = pctChange(trafficCurrent.visits, trafficPrevious.visits);
const conversionPointDelta = trafficCurrent.conversion - trafficPrevious.conversion;

function buildKpis(productCount: number | null) {
  return [
    {
      label: "Products Listed",
      value: productCount === null ? "…" : String(productCount),
      chip: null as React.ReactNode,
      connected: true,
    },
    {
      label: "This Month's Revenue",
      value: formatPrice(current.revenue),
      chip: <TrendChip value={revenueGrowth} />,
      connected: false,
    },
    {
      label: "Units Sold",
      value: String(current.units),
      chip: <TrendChip value={unitsGrowth} />,
      connected: false,
    },
    {
      label: "Avg. Order Value",
      value: formatPrice(Math.round(avgOrderValue)),
      chip: <TrendChip value={aovGrowth} />,
      connected: false,
    },
  ];
}

function TrendChip({ value }: { value: number }) {
  const isUp = value >= 0;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
        isUp ? "bg-secondary/15 text-secondary" : "bg-charcoal/5 text-brown/60"
      }`}
    >
      <svg width="10" height="10" viewBox="0 0 24 24" fill="none">
        <path
          d={isUp ? "M12 19V5M5 12l7-7 7 7" : "M12 5v14M5 12l7 7 7-7"}
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {isUp ? "+" : ""}
      {value.toFixed(1)}% vs last month
    </span>
  );
}

function PointTrendChip({ value, suffix = "pp" }: { value: number; suffix?: string }) {
  const isUp = value >= 0;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
        isUp ? "bg-secondary/15 text-secondary" : "bg-charcoal/5 text-brown/60"
      }`}
    >
      <svg width="10" height="10" viewBox="0 0 24 24" fill="none">
        <path
          d={isUp ? "M12 19V5M5 12l7-7 7 7" : "M12 5v14M5 12l7 7 7-7"}
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {isUp ? "+" : ""}
      {value.toFixed(1)}
      {suffix} vs last month
    </span>
  );
}

function MonthlyBarChart({
  data,
  colorClass,
  formatValue,
}: {
  data: { month: string; value: number }[];
  colorClass: string;
  formatValue: (value: number) => string;
}) {
  const max = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="mt-5 flex h-[164px] items-end gap-3">
      {data.map((point, i) => {
        const prevValue = i > 0 ? data[i - 1].value : null;
        const delta = prevValue ? pctChange(point.value, prevValue) : null;
        const barHeight = Math.max((point.value / max) * 112, 4);
        return (
          <div
            key={point.month}
            className="group relative flex flex-1 flex-col items-center justify-end gap-1.5"
          >
            <span className="text-[11px] font-medium text-forest">
              {formatValue(point.value)}
            </span>
            <div
              className={`w-full rounded-t-[4px] ${colorClass}`}
              style={{ height: `${barHeight}px` }}
            />
            <span className="text-[10px] uppercase tracking-wide text-brown/50">
              {point.month}
            </span>

            <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 whitespace-nowrap rounded-md bg-charcoal px-2.5 py-1.5 text-[11px] text-cream opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
              {point.month}: {formatValue(point.value)}
              {delta !== null ? (
                <span className={delta >= 0 ? "ml-1 text-secondary" : "ml-1 text-cream/60"}>
                  ({delta >= 0 ? "+" : ""}
                  {delta.toFixed(0)}%)
                </span>
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}

const emptyOrderCounts: Record<OrderStatus, number> = {
  Pending: 0,
  Processing: 0,
  Shipped: 0,
  Delivered: 0,
};

export default function AdminDashboardPage() {
  const [productCount, setProductCount] = useState<number | null>(null);
  const [orderCounts, setOrderCounts] = useState<Record<OrderStatus, number>>(emptyOrderCounts);

  useEffect(() => {
    let cancelled = false;

    productsService
      .list()
      .then((data) => {
        if (!cancelled) setProductCount(data.length);
      })
      .catch(() => {});

    ordersService
      .list()
      .then((orders) => {
        if (cancelled) return;
        const counts = { ...emptyOrderCounts };
        orders.forEach((order) => {
          counts[order.status] += 1;
        });
        setOrderCounts(counts);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  const kpis = buildKpis(productCount);
  const totalOrders = Object.values(orderCounts).reduce((sum, count) => sum + count, 0);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl uppercase tracking-tight text-forest">
            Overview
          </h1>
          <p className="mt-1 text-sm text-brown">
            Here&rsquo;s what&rsquo;s happening with your store.
          </p>
        </div>
        <Link
          href="/shop"
          className="rounded-full bg-secondary px-5 py-2.5 font-display text-xs uppercase tracking-wide text-cream shadow-sm transition-all hover:scale-[1.02] hover:shadow-lg"
        >
          View Storefront
        </Link>
      </div>

      <div className="mt-8 flex items-center gap-2">
        <h2 className="font-display text-sm uppercase tracking-wide text-forest">
          Sales Tracking
        </h2>
        <span className="rounded-full bg-charcoal/5 px-2 py-0.5 text-[10px] uppercase tracking-wide text-brown/50">
          Sample data
        </span>
      </div>
      <p className="mt-1 text-xs text-brown/50">
        Preview numbers — connect an orders backend for live tracking.
      </p>

      <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="rounded-2xl border border-paper bg-beige p-5">
            <p className="text-xs uppercase tracking-wide text-brown">{kpi.label}</p>
            <p className="mt-1 font-display text-2xl text-forest">{kpi.value}</p>
            <div className="mt-2">
              {kpi.chip ?? (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide ${
                    kpi.connected ? "bg-secondary text-cream shadow-sm" : "bg-charcoal/5 text-brown/50"
                  }`}
                >
                  {kpi.connected ? "Live" : "Not connected"}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-paper bg-beige p-6">
          <h3 className="font-display text-sm uppercase tracking-wide text-forest">
            Monthly Revenue
          </h3>
          <MonthlyBarChart
            data={monthlySales.map((m) => ({ month: m.month, value: m.revenue }))}
            colorClass="bg-secondary"
            formatValue={formatPrice}
          />
        </div>

        <div className="rounded-2xl border border-paper bg-beige p-6">
          <h3 className="font-display text-sm uppercase tracking-wide text-forest">
            Units Sold
          </h3>
          <MonthlyBarChart
            data={monthlySales.map((m) => ({ month: m.month, value: m.units }))}
            colorClass="bg-forest"
            formatValue={(value) => `${value}`}
          />
        </div>
      </div>

      <div className="mt-8 flex items-center gap-2">
        <h2 className="font-display text-sm uppercase tracking-wide text-forest">
          Orders &amp; Traffic
        </h2>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.6fr]">
        <div className="rounded-2xl border border-paper bg-beige p-6">
          <h3 className="font-display text-sm uppercase tracking-wide text-forest">
            Order Status
          </h3>
          <p className="mt-1 text-xs text-brown/60">{totalOrders} orders</p>

          <div className="mt-4 flex h-3 w-full gap-[2px] overflow-hidden rounded-full bg-paper">
            {orderStatusMeta.map((s) => (
              <div
                key={s.status}
                className={`${s.colorClass} h-full first:rounded-l-full last:rounded-r-full`}
                style={{ width: `${totalOrders ? (orderCounts[s.status] / totalOrders) * 100 : 0}%` }}
              />
            ))}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            {orderStatusMeta.map((s) => (
              <div key={s.status} className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${s.colorClass}`} />
                <span className="text-xs text-brown">{s.status}</span>
                <span className="ml-auto text-xs font-medium text-charcoal">
                  {orderCounts[s.status]}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-paper bg-beige p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-sm uppercase tracking-wide text-forest">
                Site Visits
              </h3>
              <span className="rounded-full bg-charcoal/5 px-2 py-0.5 text-[10px] uppercase tracking-wide text-brown/50">
                Sample data
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-brown/60">
                Conversion {trafficCurrent.conversion.toFixed(1)}%
              </span>
              <PointTrendChip value={conversionPointDelta} />
            </div>
          </div>
          <p className="mt-1 text-xs text-brown/60">
            {trafficCurrent.visits.toLocaleString("en-US")} unique visitors this month
            <span className="ml-2 inline-block align-middle">
              <TrendChip value={visitsGrowth} />
            </span>
          </p>

          <MonthlyBarChart
            data={trafficData.map((m) => ({ month: m.month, value: m.visits }))}
            colorClass="bg-brown"
            formatValue={(value) => value.toLocaleString("en-US")}
          />
        </div>
      </div>
    </div>
  );
}
