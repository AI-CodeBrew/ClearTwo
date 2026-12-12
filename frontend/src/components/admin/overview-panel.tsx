"use client";

import { money } from "@/lib/api";
import type { AdminOverview } from "@/lib/types";
import { SectionHeader } from "@/components/admin/section-header";

function severityChip(severity: string) {
  if (severity === "error") return "gig-chip-error";
  if (severity === "warning") return "gig-chip-warn";
  return "gig-chip-info";
}

export function OverviewPanel({
  overview,
  days,
  onDaysChange,
  onOpenSection,
}: {
  overview: AdminOverview | null;
  days: number;
  onDaysChange: (days: number) => void;
  onOpenSection: (id: string) => void;
}) {
  if (!overview) {
    return <p className="text-sm text-[var(--gig-muted)]">Loading overview…</p>;
  }

  const kpis = [
    {
      label: "Unpaid this period",
      value: money(overview.kpis.unpaid_in_period),
      hint: `${overview.kpis.orders_in_period} orders`,
      action: "orders",
    },
    {
      label: "Total owed",
      value: money(overview.kpis.total_owed),
      hint: "Open / unpaid balances",
      action: "payments",
    },
    {
      label: "Needs reorder",
      value: String(overview.kpis.products_needing_reorder),
      hint: "Low stock lines",
      action: "catalog",
    },
    {
      label: "Negative stock",
      value: String(overview.kpis.negative_stock),
      hint: "Fix in stock tools",
      action: "control",
    },
    {
      label: "Pending approvals",
      value: String(overview.kpis.pending_approvals),
      hint: "Trade accounts waiting",
      action: "customers",
    },
  ];

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Today"
        title="Good day — here’s the office at a glance"
        description="Start with unpaid balances, stock gaps and new trade accounts. Jump into any card to dig in."
        actions={
          <div className="flex gap-2 rounded-full border border-[var(--gig-border)] bg-white p-1">
            {[1, 7, 30].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => onDaysChange(value)}
                className={`min-h-9 rounded-full px-3 text-sm font-semibold ${
                  days === value ? "bg-[var(--gig-teal)] text-white" : "text-[var(--gig-muted)] hover:text-[var(--gig-ink)]"
                }`}
              >
                {value === 1 ? "Today" : `${value} days`}
              </button>
            ))}
          </div>
        }
      />

      {overview.health_banner.length ? (
        <div className="gig-card space-y-2 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-bold">Needs attention</p>
              <p className="text-sm text-[var(--gig-muted)]">Clear these before the busy delivery window.</p>
            </div>
            <button
              type="button"
              className="text-sm font-semibold text-[var(--gig-teal)]"
              onClick={() => onOpenSection("control")}
            >
              Open control centre →
            </button>
          </div>
          {overview.health_banner.map((issue) => (
            <div
              key={issue.id}
              className="flex flex-wrap items-start gap-2 border-t border-[var(--gig-border)] pt-3 first:border-0 first:pt-0"
            >
              <span className={`gig-chip ${severityChip(issue.severity)}`}>{issue.severity}</span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{issue.title}</p>
                <p className="text-xs text-[var(--gig-muted)]">{issue.fix}</p>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {kpis.map((kpi) => (
          <button
            key={kpi.label}
            type="button"
            onClick={() => onOpenSection(kpi.action)}
            className="gig-card p-4 text-left transition hover:-translate-y-0.5 hover:border-teal-200"
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--gig-muted)]">{kpi.label}</p>
            <p className="gig-stat mt-2 text-2xl font-bold tabular-nums">{kpi.value}</p>
            <p className="mt-1 text-xs text-[var(--gig-muted)]">{kpi.hint}</p>
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="gig-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-[var(--gig-border)] px-5 py-3.5">
            <div>
              <h3 className="font-bold">Recent orders</h3>
              <p className="text-xs text-[var(--gig-muted)]">Newest first in this period</p>
            </div>
            <button
              type="button"
              className="text-sm font-semibold text-[var(--gig-teal)]"
              onClick={() => onOpenSection("orders")}
            >
              All orders
            </button>
          </div>
          <ul className="divide-y divide-[var(--gig-border)]">
            {overview.recent_orders.length === 0 ? (
              <li className="gig-empty">No orders in this period.</li>
            ) : (
              overview.recent_orders.map((order) => (
                <li key={order.id} className="flex items-center justify-between gap-3 px-5 py-3.5 text-sm">
                  <div className="min-w-0">
                    <p className="font-semibold">{order.number}</p>
                    <p className="truncate text-[var(--gig-muted)]">{order.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold tabular-nums">{money(order.total)}</p>
                    <button
                      type="button"
                      className="text-xs font-semibold text-[var(--gig-teal)]"
                      onClick={() => onOpenSection("payments")}
                    >
                      Take payment
                    </button>
                  </div>
                </li>
              ))
            )}
          </ul>
        </section>

        <section className="gig-card overflow-hidden">
          <div className="border-b border-[var(--gig-border)] px-5 py-3.5">
            <h3 className="font-bold">Biggest stock gaps</h3>
            <p className="text-xs text-[var(--gig-muted)]">Prioritise reorders and counts</p>
          </div>
          <ul className="divide-y divide-[var(--gig-border)]">
            {overview.biggest_stock_gaps.length === 0 ? (
              <li className="gig-empty">No stock gaps flagged.</li>
            ) : (
              overview.biggest_stock_gaps.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 px-5 py-3.5 text-sm">
                  <p className="min-w-0 truncate font-semibold">{item.name}</p>
                  <span className={`gig-chip ${(item.stock ?? 0) < 0 ? "gig-chip-error" : "gig-chip-warn"}`}>
                    {item.stock ?? "—"}
                  </span>
                </li>
              ))
            )}
          </ul>
        </section>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="gig-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-[var(--gig-border)] px-5 py-3.5">
            <div>
              <h3 className="font-bold">Pending trade accounts</h3>
              <p className="text-xs text-[var(--gig-muted)]">Approve before they can order</p>
            </div>
            <button
              type="button"
              className="text-sm font-semibold text-[var(--gig-teal)]"
              onClick={() => onOpenSection("customers")}
            >
              Customers
            </button>
          </div>
          <ul className="divide-y divide-[var(--gig-border)]">
            {overview.pending_customers.length === 0 ? (
              <li className="gig-empty">No pending approvals.</li>
            ) : (
              overview.pending_customers.map((user) => (
                <li key={user.id} className="px-5 py-3.5 text-sm">
                  <p className="font-semibold">{user.name || user.email}</p>
                  <p className="text-[var(--gig-muted)]">{user.email}</p>
                </li>
              ))
            )}
          </ul>
        </section>

        <section className="gig-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-[var(--gig-border)] px-5 py-3.5">
            <div>
              <h3 className="font-bold">Routes this week</h3>
              <p className="text-xs text-[var(--gig-muted)]">Today: {overview.today_weekday}</p>
            </div>
            <button
              type="button"
              className="text-sm font-semibold text-[var(--gig-teal)]"
              onClick={() => onOpenSection("deliveries")}
            >
              Deliveries
            </button>
          </div>
          {overview.routes_this_week.length === 0 ? (
            <div className="px-5 py-6 text-sm text-[var(--gig-muted)]">
              No routes set up yet.
              <button
                type="button"
                className="mt-3 block font-semibold text-[var(--gig-teal)]"
                onClick={() => onOpenSection("control")}
              >
                Set up routes in control centre →
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[var(--gig-border)]">
              {overview.routes_this_week.map((route) => (
                <li
                  key={route.id}
                  className={`flex items-center justify-between gap-3 px-5 py-3.5 text-sm ${
                    route.is_today ? "bg-teal-50/70" : ""
                  }`}
                >
                  <div>
                    <p className="font-semibold">{route.name}</p>
                    <p className="text-[var(--gig-muted)]">{route.weekday}</p>
                  </div>
                  {route.is_today ? <span className="gig-chip gig-chip-ok">Today</span> : null}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
