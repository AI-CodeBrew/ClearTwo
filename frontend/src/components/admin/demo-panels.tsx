"use client";

import { money } from "@/lib/api";
import type { CrmDemoData, CrmSettings } from "@/lib/types";

import { SectionHeader } from "@/components/admin/section-header";

function TableCard({
  title,
  hint,
  headers,
  rows,
}: {
  title: string;
  hint?: string;
  headers: string[];
  rows: (string | number)[][];
}) {
  return (
    <section className="gig-card overflow-hidden">
      <div className="border-b border-[var(--gig-border)] px-5 py-3.5">
        <h3 className="font-bold">{title}</h3>
        {hint ? <p className="mt-1 text-xs text-[var(--gig-muted)]">{hint}</p> : null}
      </div>
      <div className="gig-table-wrap">
        <table className="gig-table">
          <thead>
            <tr>
              {headers.map((header) => (
                <th key={header}>{header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={index}>
                {row.map((cell, cellIndex) => (
                  <td
                    key={cellIndex}
                    className={
                      cellIndex === row.length - 1 && typeof cell === "string" && cell.startsWith("£")
                        ? "text-right tabular-nums font-semibold"
                        : ""
                    }
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function DeliveriesDemoPanel({ demo, settings }: { demo: CrmDemoData | null; settings: CrmSettings | null }) {
  if (!demo) return <p className="text-sm text-[var(--gig-muted)]">Loading deliveries…</p>;
  return (
    <div className="space-y-4">
      <SectionHeader
        eyebrow="Operations"
        title="Deliveries & routes"
        description="Plan the week’s runs, assign drivers and track today’s drops. Edit drivers and route days in Control centre."
      />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {(settings?.routes || []).map((route) => (
          <div key={route.id} className="gig-card p-4">
            <p className="text-xs uppercase tracking-wide text-[var(--gig-muted)]">{route.weekday}</p>
            <p className="mt-1 font-bold">{route.name}</p>
            <p className="mt-2 text-xs text-[var(--gig-muted)]">{(route.stops || []).slice(0, 2).join(" · ")}</p>
          </div>
        ))}
      </div>
      <TableCard
        title="Delivery list"
        hint="Driver phone view will use Delivered / Failed + cash collected"
        headers={["Date", "Route", "Driver", "Customer", "Status", "Cash", "Invoice"]}
        rows={demo.deliveries.map((row) => [
          row.date,
          row.route,
          row.driver,
          row.customer,
          row.status,
          money(row.cash_collected),
          row.invoices,
        ])}
      />
    </div>
  );
}

export function SuppliersDemoPanel({ demo }: { demo: CrmDemoData | null }) {
  if (!demo) return <p className="text-sm text-[var(--gig-muted)]">Loading suppliers…</p>;
  return (
    <div className="space-y-4">
      <SectionHeader
        eyebrow="Operations"
        title="Suppliers & purchasing"
        description="Keep supplier contacts tidy and track purchase orders from draft through to goods received."
      />
      <TableCard
        title="Suppliers"
        headers={["Supplier", "Contact", "Phone", "Balance", "Last order", "Status"]}
        rows={demo.suppliers.map((row) => [
          row.name,
          row.contact,
          row.phone,
          money(row.balance),
          row.last_order,
          row.status,
        ])}
      />
      <TableCard
        title="Purchase orders"
        headers={["PO", "Supplier", "Date", "Lines", "Total cost", "Margin", "Status"]}
        rows={demo.purchase_orders.map((row) => [
          row.id,
          row.supplier,
          row.date,
          row.lines,
          money(row.total_cost),
          row.margin,
          row.status,
        ])}
      />
    </div>
  );
}

export function PaymentsDemoPanel({ demo }: { demo: CrmDemoData | null }) {
  if (!demo) return <p className="text-sm text-[var(--gig-muted)]">Loading payments…</p>;
  return (
    <div className="space-y-4">
      <SectionHeader
        eyebrow="Operations"
        title="Payments & expenses"
        description="Record customer payments against invoices and keep office expenses with VAT in one place."
      />
      <TableCard
        title="Recent payments"
        headers={["Date", "Customer", "Method", "Amount", "Allocated to"]}
        rows={demo.payments.map((row) => [row.date, row.customer, row.method, money(row.amount), row.allocated_to])}
      />
      <TableCard
        title="Expenses"
        headers={["Date", "Type", "Method", "Total", "VAT"]}
        rows={demo.expenses.map((row) => [row.date, row.type, row.method, money(row.total), money(row.vat)])}
      />
    </div>
  );
}

export function ReportsDemoPanel({ demo }: { demo: CrmDemoData | null }) {
  if (!demo) return <p className="text-sm text-[var(--gig-muted)]">Loading reports…</p>;
  const { reports } = demo;
  return (
    <div className="space-y-4">
      <SectionHeader
        eyebrow="Operations"
        title="Reports"
        description="Sales, VAT, aged debt, driver cash and low-stock — the numbers the office checks every week."
      />
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="gig-card p-4">
          <p className="text-xs uppercase text-[var(--gig-muted)]">VAT sales</p>
          <p className="gig-stat mt-1 text-2xl font-bold">{money(reports.vat_summary.vat_sales)}</p>
        </div>
        <div className="gig-card p-4">
          <p className="text-xs uppercase text-[var(--gig-muted)]">Non-VAT sales</p>
          <p className="gig-stat mt-1 text-2xl font-bold">{money(reports.vat_summary.non_vat_sales)}</p>
        </div>
        <div className="gig-card p-4">
          <p className="text-xs uppercase text-[var(--gig-muted)]">VAT collected</p>
          <p className="gig-stat mt-1 text-2xl font-bold">{money(reports.vat_summary.vat_collected)}</p>
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <TableCard
          title="Sales by category"
          headers={["Category", "Sales"]}
          rows={reports.sales_by_category.map((row) => [row.label, money(row.value)])}
        />
        <TableCard
          title="Aged debt"
          headers={["Bucket", "Amount"]}
          rows={reports.aged_debt.map((row) => [row.bucket, money(row.amount)])}
        />
        <TableCard
          title="Driver cash collected"
          headers={["Driver", "Collected"]}
          rows={reports.driver_cash.map((row) => [row.driver, money(row.collected)])}
        />
        <TableCard
          title="Low stock"
          headers={["Product", "Stock", "Reorder"]}
          rows={reports.low_stock.map((row) => [row.name, row.stock, row.reorder])}
        />
      </div>
    </div>
  );
}
