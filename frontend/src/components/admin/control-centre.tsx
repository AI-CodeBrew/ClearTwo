"use client";

import { FormEvent, useEffect, useState } from "react";
import { ApiError, api } from "@/lib/api";
import type { AdminHealth, AuditEntry, CrmSettings, Product, StockLedgerEntry } from "@/lib/types";

type ControlTab =
  | "checklist"
  | "roles"
  | "routes"
  | "rules"
  | "company"
  | "stock"
  | "audit"
  | "migrations";

const field =
  "mt-1 w-full rounded-xl border border-[var(--gig-border)] bg-white px-3 py-2.5 text-sm outline-none focus:border-[var(--gig-teal)]";

function severityChip(severity: string) {
  if (severity === "error") return "gig-chip-error";
  if (severity === "warning") return "gig-chip-warn";
  return "gig-chip-info";
}

export function ControlCentrePanel({
  token,
  health,
  settings,
  audit,
  ledger,
  products,
  onRefresh,
  onError,
}: {
  token: string;
  health: AdminHealth | null;
  settings: CrmSettings | null;
  audit: AuditEntry[];
  ledger: StockLedgerEntry[];
  products: Product[];
  onRefresh: () => Promise<void>;
  onError: (message: string) => void;
}) {
  const [tab, setTab] = useState<ControlTab>("checklist");
  const [driverName, setDriverName] = useState("");
  const [driverPhone, setDriverPhone] = useState("");
  const [routeName, setRouteName] = useState("");
  const [routeDay, setRouteDay] = useState("Monday");
  const [stockProduct, setStockProduct] = useState("");
  const [stockDelta, setStockDelta] = useState("1");
  const [stockReason, setStockReason] = useState("");
  const [stockKind, setStockKind] = useState("receive");
  const [company, setCompany] = useState(settings?.company || { name: "Gig Food Service" });
  const [rules, setRules] = useState(settings?.business_rules || {});
  const [dryRun, setDryRun] = useState<AdminHealth | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (settings?.company) setCompany(settings.company);
    if (settings?.business_rules) setRules(settings.business_rules);
  }, [settings]);

  const tabs: { id: ControlTab; label: string }[] = [
    { id: "checklist", label: "Set-up checklist" },
    { id: "roles", label: "Users & roles" },
    { id: "routes", label: "Routes & drivers" },
    { id: "rules", label: "Business rules" },
    { id: "company", label: "Company & branding" },
    { id: "stock", label: "Stock tools" },
    { id: "audit", label: "Audit log" },
    { id: "migrations", label: "Data tools" },
  ];

  async function saveCompany(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      await api.adminCrmSettingsUpdate(token, { company, reason: "Company profile updated" });
      await onRefresh();
    } catch (err) {
      onError(err instanceof ApiError ? err.message : "Could not save company settings");
    } finally {
      setBusy(false);
    }
  }

  async function saveRules(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      await api.adminCrmSettingsUpdate(token, { business_rules: rules, reason: "Business rules updated" });
      await onRefresh();
    } catch (err) {
      onError(err instanceof ApiError ? err.message : "Could not save rules");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--gig-muted)]">Admin only</p>
        <h2 className="mt-1 text-3xl font-bold tracking-tight">Admin Control Centre</h2>
        <p className="mt-2 max-w-2xl text-sm text-[var(--gig-muted)]">
          Configure the wholesale portal without touching code. Existing Catalog, Customers and Orders tabs still work
          exactly as before.
        </p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`min-h-10 shrink-0 rounded-full px-3 text-sm font-semibold ${
              tab === item.id ? "bg-[var(--gig-sidebar)] text-white" : "border border-[var(--gig-border)] bg-white"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "checklist" && health ? (
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {Object.entries(health.counts)
              .slice(0, 8)
              .map(([key, value]) => (
                <div key={key} className="gig-card p-4">
                  <p className="text-xs uppercase tracking-wide text-[var(--gig-muted)]">{key.replaceAll("_", " ")}</p>
                  <p className="gig-stat mt-1 text-2xl font-bold">{value}</p>
                </div>
              ))}
          </div>
          {health.issues.map((issue) => (
            <div key={issue.id} className="gig-card flex flex-wrap items-start gap-3 p-4">
              <span className={`gig-chip ${severityChip(issue.severity)}`}>{issue.severity}</span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{issue.title}</p>
                <p className="mt-1 text-sm text-[var(--gig-muted)]">{issue.fix}</p>
              </div>
              <button
                type="button"
                className="min-h-10 rounded-full border border-[var(--gig-border)] px-3 text-sm font-semibold"
                onClick={() => {
                  if (issue.id === "no_drivers" || issue.id === "no_routes") setTab("routes");
                  else if (issue.id === "negative_stock" || issue.id === "reorder_sanity") setTab("stock");
                  else if (issue.id.startsWith("duplicate") || issue.id === "non_products" || issue.id === "test_data")
                    setTab("migrations");
                  else if (issue.id === "pending_approvals") onError("Use the Customers tab to approve accounts.");
                }}
              >
                Fix
              </button>
            </div>
          ))}
          {!health.issues.length ? (
            <div className="gig-card p-6 text-sm text-[var(--gig-muted)]">No open checklist issues. Nice work.</div>
          ) : null}
        </div>
      ) : null}

      {tab === "roles" && settings ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {settings.roles.map((role) => (
            <div key={role.id} className="gig-card p-4">
              <p className="text-lg font-bold">{role.name}</p>
              <p className="mt-1 text-xs uppercase tracking-wide text-[var(--gig-muted)]">{role.id}</p>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {role.permissions.map((perm) => (
                  <li key={perm} className="gig-chip gig-chip-info">
                    {perm}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="gig-card p-4 text-sm text-[var(--gig-muted)] lg:col-span-2">
            Permission matrix is stored server-side in CRM settings. Staff login multi-user auth can be wired next without
            changing this matrix shape. Current portal still uses the single admin JWT for all Control Centre actions.
          </div>
        </div>
      ) : null}

      {tab === "routes" && settings ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <form
            className="gig-card space-y-3 p-4"
            onSubmit={async (event) => {
              event.preventDefault();
              try {
                await api.adminAddDriver(token, { name: driverName, phone: driverPhone, active: true });
                setDriverName("");
                setDriverPhone("");
                await onRefresh();
              } catch (err) {
                onError(err instanceof ApiError ? err.message : "Could not add driver");
              }
            }}
          >
            <h3 className="font-bold">Add driver</h3>
            <label className="block text-sm">
              Name
              <input className={field} value={driverName} required onChange={(e) => setDriverName(e.target.value)} />
            </label>
            <label className="block text-sm">
              Phone
              <input className={field} value={driverPhone} onChange={(e) => setDriverPhone(e.target.value)} />
            </label>
            <button className="min-h-11 rounded-full bg-[var(--gig-teal)] px-4 text-sm font-semibold text-white">Save driver</button>
          </form>
          <form
            className="gig-card space-y-3 p-4"
            onSubmit={async (event) => {
              event.preventDefault();
              try {
                await api.adminAddRoute(token, { name: routeName, weekday: routeDay, stops: [], active: true });
                setRouteName("");
                await onRefresh();
              } catch (err) {
                onError(err instanceof ApiError ? err.message : "Could not add route");
              }
            }}
          >
            <h3 className="font-bold">Add route</h3>
            <label className="block text-sm">
              Name
              <input className={field} value={routeName} required onChange={(e) => setRouteName(e.target.value)} />
            </label>
            <label className="block text-sm">
              Weekday
              <select className={field} value={routeDay} onChange={(e) => setRouteDay(e.target.value)}>
                {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((day) => (
                  <option key={day} value={day}>
                    {day}
                  </option>
                ))}
              </select>
            </label>
            <button className="min-h-11 rounded-full bg-[var(--gig-teal)] px-4 text-sm font-semibold text-white">Save route</button>
          </form>
          <div className="gig-card p-4 lg:col-span-2">
            <h3 className="font-bold">Drivers ({settings.drivers.length})</h3>
            <ul className="mt-3 divide-y divide-[var(--gig-border)]">
              {settings.drivers.length === 0 ? (
                <li className="py-3 text-sm text-[var(--gig-muted)]">None yet.</li>
              ) : (
                settings.drivers.map((driver) => (
                  <li key={driver.id} className="flex justify-between py-2 text-sm">
                    <span className="font-semibold">{driver.name}</span>
                    <span className="text-[var(--gig-muted)]">{driver.phone || "—"}</span>
                  </li>
                ))
              )}
            </ul>
            <h3 className="mt-5 font-bold">Routes ({settings.routes.length})</h3>
            <ul className="mt-3 divide-y divide-[var(--gig-border)]">
              {settings.routes.length === 0 ? (
                <li className="py-3 text-sm text-[var(--gig-muted)]">None yet.</li>
              ) : (
                settings.routes.map((route) => (
                  <li key={route.id} className="flex justify-between py-2 text-sm">
                    <span className="font-semibold">{route.name}</span>
                    <span className="text-[var(--gig-muted)]">{route.weekday}</span>
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>
      ) : null}

      {tab === "rules" ? (
        <form onSubmit={saveRules} className="gig-card space-y-3 p-4">
          <h3 className="font-bold">Business rules</h3>
          {(
            [
              ["block_orders_over_credit_limit", "Block orders over credit limit"],
              ["stop_stock_below_zero", "Stop stock going below zero"],
              ["require_supplier_order_confirmation", "Require confirmation for supplier orders"],
              ["auto_email_statements_weekly", "Auto-email statements weekly"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="flex min-h-11 items-center gap-3 text-sm">
              <input
                type="checkbox"
                checked={Boolean(rules[key])}
                onChange={(e) => setRules({ ...rules, [key]: e.target.checked })}
              />
              {label}
            </label>
          ))}
          <label className="block text-sm">
            Max reorder level (sanity)
            <input
              className={field}
              type="number"
              value={Number(rules.max_reorder_level || 100000)}
              onChange={(e) => setRules({ ...rules, max_reorder_level: Number(e.target.value) })}
            />
          </label>
          <button disabled={busy} className="min-h-11 rounded-full bg-[var(--gig-teal)] px-4 text-sm font-semibold text-white disabled:opacity-60">
            Save rules
          </button>
        </form>
      ) : null}

      {tab === "company" ? (
        <form onSubmit={saveCompany} className="gig-card grid gap-3 p-4 sm:grid-cols-2">
          <h3 className="font-bold sm:col-span-2">Company & branding</h3>
          {(
            [
              ["name", "Company name"],
              ["trading_as", "Trading as"],
              ["vat_number", "VAT number"],
              ["phone", "Phone"],
              ["email", "Email"],
              ["address", "Address"],
              ["bank_details", "Bank details"],
              ["primary_colour", "Primary colour"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="block text-sm">
              {label}
              <input
                className={field}
                value={String((company as Record<string, string | undefined>)[key] || "")}
                onChange={(e) => setCompany({ ...company, [key]: e.target.value })}
              />
            </label>
          ))}
          <div className="sm:col-span-2">
            <button disabled={busy} className="min-h-11 rounded-full bg-[var(--gig-teal)] px-4 text-sm font-semibold text-white disabled:opacity-60">
              Save company
            </button>
          </div>
        </form>
      ) : null}

      {tab === "stock" ? (
        <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
          <form
            className="gig-card space-y-3 p-4"
            onSubmit={async (event) => {
              event.preventDefault();
              try {
                await api.adminStockAdjust(token, {
                  product_id: stockProduct,
                  delta: Number(stockDelta),
                  reason: stockReason,
                  kind: stockKind,
                });
                setStockReason("");
                await onRefresh();
              } catch (err) {
                onError(err instanceof ApiError ? err.message : "Stock adjust failed");
              }
            }}
          >
            <h3 className="font-bold">Receive / adjust stock</h3>
            <p className="text-xs text-[var(--gig-muted)]">Writes a ledger entry and audit row. Does not overwrite balances blindly.</p>
            <label className="block text-sm">
              Product
              <select className={field} value={stockProduct} required onChange={(e) => setStockProduct(e.target.value)}>
                <option value="">Select…</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name} ({product.stock})
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              Kind
              <select className={field} value={stockKind} onChange={(e) => setStockKind(e.target.value)}>
                <option value="receive">Supplier receive (+)</option>
                <option value="count">Stock count</option>
                <option value="waste">Waste / damage (−)</option>
                <option value="adjustment">Manual adjustment</option>
              </select>
            </label>
            <label className="block text-sm">
              Delta (use negative to reduce)
              <input className={field} type="number" value={stockDelta} required onChange={(e) => setStockDelta(e.target.value)} />
            </label>
            <label className="block text-sm">
              Reason (required)
              <input className={field} value={stockReason} required minLength={3} onChange={(e) => setStockReason(e.target.value)} />
            </label>
            <button className="min-h-11 rounded-full bg-[var(--gig-teal)] px-4 text-sm font-semibold text-white">Post ledger entry</button>
          </form>
          <div className="gig-card overflow-hidden">
            <div className="border-b border-[var(--gig-border)] px-4 py-3 font-bold">Recent stock ledger</div>
            <ul className="max-h-[28rem] divide-y divide-[var(--gig-border)] overflow-auto">
              {ledger.length === 0 ? (
                <li className="px-4 py-6 text-sm text-[var(--gig-muted)]">No ledger entries yet.</li>
              ) : (
                ledger.map((row) => (
                  <li key={row.id} className="px-4 py-3 text-sm">
                    <div className="flex justify-between gap-2">
                      <p className="font-semibold">{row.product_name || row.product_id}</p>
                      <p className={`font-bold tabular-nums ${row.delta >= 0 ? "text-[var(--gig-teal)]" : "text-[var(--gig-danger)]"}`}>
                        {row.delta >= 0 ? "+" : ""}
                        {row.delta}
                      </p>
                    </div>
                    <p className="text-xs text-[var(--gig-muted)]">
                      {row.before} → {row.after} · {row.kind} · {row.reason}
                    </p>
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>
      ) : null}

      {tab === "audit" ? (
        <div className="gig-card overflow-hidden">
          <div className="border-b border-[var(--gig-border)] px-4 py-3 font-bold">Audit log</div>
          <ul className="max-h-[36rem] divide-y divide-[var(--gig-border)] overflow-auto">
            {audit.length === 0 ? (
              <li className="px-4 py-6 text-sm text-[var(--gig-muted)]">No audited actions yet.</li>
            ) : (
              audit.map((row) => (
                <li key={row.id} className="px-4 py-3 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold">{row.action}</p>
                    <p className="text-xs text-[var(--gig-muted)]">{new Date(row.at).toLocaleString("en-GB")}</p>
                  </div>
                  <p className="text-[var(--gig-muted)]">
                    {row.actor} · {row.entity}/{row.entity_id}
                  </p>
                  {row.reason ? <p className="mt-1">{row.reason}</p> : null}
                </li>
              ))
            )}
          </ul>
        </div>
      ) : null}

      {tab === "migrations" && health ? (
        <div className="space-y-4">
          <div className="gig-card p-4">
            <h3 className="font-bold">Migration plan (dry-run first)</h3>
            <ol className="mt-3 space-y-2">
              {health.migration_plan.map((step) => (
                <li key={step.step} className="text-sm">
                  <span className="font-semibold">
                    {step.step}. {step.title}
                  </span>
                  <p className="text-[var(--gig-muted)]">{step.detail}</p>
                </li>
              ))}
            </ol>
            <button
              type="button"
              className="mt-4 min-h-11 rounded-full bg-[var(--gig-sidebar)] px-4 text-sm font-semibold text-white"
              onClick={async () => {
                try {
                  const result = await api.adminMigrationDryRun(token);
                  setDryRun(result.report);
                } catch (err) {
                  onError(err instanceof ApiError ? err.message : "Dry-run failed");
                }
              }}
            >
              Run dry-run report
            </button>
            <p className="mt-2 text-xs text-[var(--gig-muted)]">
              GET dry-run only — no merges applied. Apply endpoint will require explicit confirmation later.
            </p>
          </div>
          {settings ? (
            <div className="gig-card p-4">
              <h3 className="font-bold">Invoice adjustment types (not products)</h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {settings.adjustment_types.map((item) => (
                  <li key={item.id} className="gig-chip gig-chip-ok">
                    {item.label}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {dryRun ? (
            <div className="gig-card p-4 text-sm">
              <p className="font-bold">Dry-run snapshot</p>
              <p className="mt-1 text-[var(--gig-muted)]">Generated {new Date(dryRun.generated_at).toLocaleString("en-GB")}</p>
              <pre className="mt-3 max-h-80 overflow-auto rounded-xl bg-[var(--gig-page)] p-3 text-xs">
                {JSON.stringify(dryRun.samples, null, 2)}
              </pre>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
