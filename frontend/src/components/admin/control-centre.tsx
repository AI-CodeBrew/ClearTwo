"use client";

import { FormEvent, useEffect, useState } from "react";
import { ApiError, api } from "@/lib/api";
import type { AdminHealth, AuditEntry, CrmSettings, Product, StockLedgerEntry } from "@/lib/types";
import { SectionHeader } from "@/components/admin/section-header";

type ControlTab =
  | "checklist"
  | "company"
  | "routes"
  | "roles"
  | "rules"
  | "stock"
  | "audit"
  | "migrations";

const field =
  "mt-1.5 w-full rounded-xl border border-[var(--gig-border)] bg-white px-3 py-2.5 text-sm outline-none focus:border-[var(--gig-teal)]";

function severityChip(severity: string) {
  if (severity === "error") return "gig-chip-error";
  if (severity === "warning") return "gig-chip-warn";
  return "gig-chip-info";
}

const TABS: { id: ControlTab; label: string; hint: string }[] = [
  { id: "checklist", label: "Health check", hint: "What still needs fixing" },
  { id: "company", label: "Company profile", hint: "Name, VAT, bank details" },
  { id: "routes", label: "Routes & drivers", hint: "Weekly delivery plan" },
  { id: "roles", label: "Team & roles", hint: "Who can do what" },
  { id: "rules", label: "Business rules", hint: "Credit, stock, statements" },
  { id: "stock", label: "Stock tools", hint: "Receive, waste, ledger" },
  { id: "audit", label: "Activity log", hint: "Who changed what" },
  { id: "migrations", label: "Data tools", hint: "Cleanup & dry-runs" },
];

export function ControlCentrePanel({
  token,
  health,
  settings,
  audit,
  ledger,
  products,
  onRefresh,
  onError,
  onSeedDemo,
  seedBusy,
}: {
  token: string;
  health: AdminHealth | null;
  settings: CrmSettings | null;
  audit: AuditEntry[];
  ledger: StockLedgerEntry[];
  products: Product[];
  onRefresh: () => Promise<void>;
  onError: (message: string) => void;
  onSeedDemo?: () => void;
  seedBusy?: boolean;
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
  const [savedNote, setSavedNote] = useState("");

  useEffect(() => {
    if (settings?.company) setCompany(settings.company);
    if (settings?.business_rules) setRules(settings.business_rules);
  }, [settings]);

  const activeTab = TABS.find((item) => item.id === tab) || TABS[0];
  const openIssues = health?.issues.length ?? 0;

  async function saveCompany(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setSavedNote("");
    try {
      await api.adminCrmSettingsUpdate(token, { company, reason: "Company profile updated" });
      await onRefresh();
      setSavedNote("Company profile saved.");
    } catch (err) {
      onError(err instanceof ApiError ? err.message : "Could not save company settings");
    } finally {
      setBusy(false);
    }
  }

  async function saveRules(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setSavedNote("");
    try {
      await api.adminCrmSettingsUpdate(token, { business_rules: rules, reason: "Business rules updated" });
      await onRefresh();
      setSavedNote("Business rules saved.");
    } catch (err) {
      onError(err instanceof ApiError ? err.message : "Could not save rules");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <SectionHeader
        eyebrow="Setup"
        title="Control centre"
        description="Configure how the wholesale portal runs — company details, delivery routes, stock controls and access rules. Changes here apply across the office."
        actions={
          onSeedDemo ? (
            <button
              type="button"
              disabled={seedBusy}
              onClick={onSeedDemo}
              className="gig-btn gig-btn-secondary disabled:opacity-60"
            >
              {seedBusy ? "Refreshing…" : "Refresh sample data"}
            </button>
          ) : null
        }
      />

      <div className="grid gap-5 lg:grid-cols-[15.5rem_minmax(0,1fr)]">
        <aside className="gig-panel h-fit p-2 lg:sticky lg:top-24">
          <p className="px-3 pb-2 pt-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--gig-muted)]">
            Settings
          </p>
          <div className="gig-cc-nav">
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  setSavedNote("");
                }}
                className={tab === item.id ? "is-active" : ""}
              >
                <span className="gig-cc-label flex w-full items-center justify-between gap-2">
                  {item.label}
                  {item.id === "checklist" && openIssues > 0 ? (
                    <span className="gig-chip gig-chip-warn">{openIssues}</span>
                  ) : null}
                </span>
                <span className="gig-cc-hint">{item.hint}</span>
              </button>
            ))}
          </div>
        </aside>

        <div className="min-w-0 space-y-4">
          <div className="gig-panel px-5 py-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-xl font-bold tracking-tight">{activeTab.label}</h3>
                <p className="mt-1 text-sm text-[var(--gig-muted)]">{activeTab.hint}</p>
              </div>
              {savedNote ? <span className="gig-chip gig-chip-ok">{savedNote}</span> : null}
            </div>
          </div>

          {tab === "checklist" ? (
            <div className="space-y-3">
              {!health ? (
                <div className="gig-panel gig-empty">Loading health check…</div>
              ) : (
                <>
                  <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    {Object.entries(health.counts)
                      .slice(0, 8)
                      .map(([key, value]) => (
                        <div key={key} className="gig-card p-4">
                          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--gig-muted)]">
                            {key.replaceAll("_", " ")}
                          </p>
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
                        className="gig-btn gig-btn-secondary"
                        onClick={() => {
                          if (issue.id === "no_drivers" || issue.id === "no_routes") setTab("routes");
                          else if (issue.id === "negative_stock" || issue.id === "reorder_sanity") setTab("stock");
                          else if (
                            issue.id.startsWith("duplicate") ||
                            issue.id === "non_products" ||
                            issue.id === "test_data"
                          )
                            setTab("migrations");
                          else if (issue.id === "pending_approvals")
                            onError("Open Customers in the left menu to approve trade accounts.");
                        }}
                      >
                        Fix this
                      </button>
                    </div>
                  ))}
                  {!health.issues.length ? (
                    <div className="gig-card p-6">
                      <p className="font-semibold text-[var(--gig-teal)]">Portal looks healthy</p>
                      <p className="mt-1 text-sm text-[var(--gig-muted)]">
                        No open checklist items. You can still refine company details, routes and rules from the menu.
                      </p>
                    </div>
                  ) : null}
                </>
              )}
            </div>
          ) : null}

          {tab === "roles" ? (
            settings ? (
              <div className="grid gap-4 lg:grid-cols-2">
                {settings.roles.map((role) => (
                  <div key={role.id} className="gig-card p-5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-lg font-bold">{role.name}</p>
                      <span className="gig-chip gig-chip-info">{role.id}</span>
                    </div>
                    <p className="mt-2 text-sm text-[var(--gig-muted)]">Permissions for this role</p>
                    <ul className="mt-3 flex flex-wrap gap-1.5">
                      {role.permissions.map((perm) => (
                        <li key={perm} className="gig-chip gig-chip-info">
                          {perm.replaceAll(".", " · ")}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
                <div className="gig-card p-5 lg:col-span-2">
                  <h3 className="font-bold">Team directory</h3>
                  <p className="mt-1 text-sm text-[var(--gig-muted)]">People who can sign in to the office portal.</p>
                  <ul className="mt-4 divide-y divide-[var(--gig-border)]">
                    {(Array.isArray(settings.staff) ? settings.staff : []).length === 0 ? (
                      <li className="py-4 text-sm text-[var(--gig-muted)]">No staff listed yet.</li>
                    ) : (
                      (Array.isArray(settings.staff) ? settings.staff : []).map((person) => {
                        const row = person as { id: string; name: string; email: string; role: string };
                        return (
                          <li key={row.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                            <div>
                              <p className="font-semibold">{row.name}</p>
                              <p className="text-[var(--gig-muted)]">{row.email}</p>
                            </div>
                            <span className="gig-chip gig-chip-info">{row.role}</span>
                          </li>
                        );
                      })
                    )}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="gig-panel gig-empty">Loading team settings…</div>
            )
          ) : null}

          {tab === "routes" ? (
            settings ? (
              <div className="grid gap-4 lg:grid-cols-2">
                <form
                  className="gig-card space-y-3 p-5"
                  onSubmit={async (event) => {
                    event.preventDefault();
                    try {
                      await api.adminAddDriver(token, { name: driverName, phone: driverPhone, active: true });
                      setDriverName("");
                      setDriverPhone("");
                      await onRefresh();
                      setSavedNote("Driver added.");
                    } catch (err) {
                      onError(err instanceof ApiError ? err.message : "Could not add driver");
                    }
                  }}
                >
                  <h3 className="font-bold">Add driver</h3>
                  <label className="block text-sm font-medium">
                    Name
                    <input className={field} value={driverName} required onChange={(e) => setDriverName(e.target.value)} />
                  </label>
                  <label className="block text-sm font-medium">
                    Phone
                    <input className={field} value={driverPhone} onChange={(e) => setDriverPhone(e.target.value)} />
                  </label>
                  <button className="gig-btn gig-btn-primary">Save driver</button>
                </form>
                <form
                  className="gig-card space-y-3 p-5"
                  onSubmit={async (event) => {
                    event.preventDefault();
                    try {
                      await api.adminAddRoute(token, { name: routeName, weekday: routeDay, stops: [], active: true });
                      setRouteName("");
                      await onRefresh();
                      setSavedNote("Route added.");
                    } catch (err) {
                      onError(err instanceof ApiError ? err.message : "Could not add route");
                    }
                  }}
                >
                  <h3 className="font-bold">Add route day</h3>
                  <label className="block text-sm font-medium">
                    Route name
                    <input className={field} value={routeName} required onChange={(e) => setRouteName(e.target.value)} />
                  </label>
                  <label className="block text-sm font-medium">
                    Weekday
                    <select className={field} value={routeDay} onChange={(e) => setRouteDay(e.target.value)}>
                      {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((day) => (
                        <option key={day} value={day}>
                          {day}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button className="gig-btn gig-btn-primary">Save route</button>
                </form>
                <div className="gig-card p-5 lg:col-span-2">
                  <div className="grid gap-6 md:grid-cols-2">
                    <div>
                      <h3 className="font-bold">Drivers ({settings.drivers.length})</h3>
                      <ul className="mt-3 divide-y divide-[var(--gig-border)]">
                        {settings.drivers.length === 0 ? (
                          <li className="py-3 text-sm text-[var(--gig-muted)]">No drivers yet — add one above.</li>
                        ) : (
                          settings.drivers.map((driver) => (
                            <li key={driver.id} className="flex justify-between gap-3 py-2.5 text-sm">
                              <span className="font-semibold">{driver.name}</span>
                              <span className="text-[var(--gig-muted)]">{driver.phone || "—"}</span>
                            </li>
                          ))
                        )}
                      </ul>
                    </div>
                    <div>
                      <h3 className="font-bold">Weekly routes ({settings.routes.length})</h3>
                      <ul className="mt-3 divide-y divide-[var(--gig-border)]">
                        {settings.routes.length === 0 ? (
                          <li className="py-3 text-sm text-[var(--gig-muted)]">No routes yet — add one above.</li>
                        ) : (
                          settings.routes.map((route) => (
                            <li key={route.id} className="flex justify-between gap-3 py-2.5 text-sm">
                              <span className="font-semibold">{route.name}</span>
                              <span className="gig-chip gig-chip-info">{route.weekday}</span>
                            </li>
                          ))
                        )}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="gig-panel gig-empty">Loading routes…</div>
            )
          ) : null}

          {tab === "rules" ? (
            <form onSubmit={saveRules} className="gig-card space-y-4 p-5">
              <p className="text-sm text-[var(--gig-muted)]">
                These toggles guide day-to-day trading. Turn them on when you want the portal to enforce the rule
                automatically.
              </p>
              {(
                [
                  ["block_orders_over_credit_limit", "Block orders that go over a customer’s credit limit"],
                  ["stop_stock_below_zero", "Never allow stock to go below zero"],
                  ["require_supplier_order_confirmation", "Require confirmation before sending purchase orders"],
                  ["auto_email_statements_weekly", "Email customer statements every week"],
                ] as const
              ).map(([key, label]) => (
                <label
                  key={key}
                  className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-[var(--gig-border)] bg-[var(--gig-page)] px-4 text-sm"
                >
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-[var(--gig-teal)]"
                    checked={Boolean(rules[key])}
                    onChange={(e) => setRules({ ...rules, [key]: e.target.checked })}
                  />
                  {label}
                </label>
              ))}
              <label className="block text-sm font-medium">
                Maximum reorder level (sanity check)
                <input
                  className={field}
                  type="number"
                  value={Number(rules.max_reorder_level || 100000)}
                  onChange={(e) => setRules({ ...rules, max_reorder_level: Number(e.target.value) })}
                />
              </label>
              <button disabled={busy} className="gig-btn gig-btn-primary disabled:opacity-60">
                {busy ? "Saving…" : "Save business rules"}
              </button>
            </form>
          ) : null}

          {tab === "company" ? (
            <form onSubmit={saveCompany} className="gig-card grid gap-4 p-5 sm:grid-cols-2">
              <p className="text-sm text-[var(--gig-muted)] sm:col-span-2">
                Used on invoices, statements and the office header. Keep VAT and bank details accurate for client
                paperwork.
              </p>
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
                <label key={key} className="block text-sm font-medium">
                  {label}
                  <input
                    className={field}
                    value={String((company as Record<string, string | undefined>)[key] || "")}
                    onChange={(e) => setCompany({ ...company, [key]: e.target.value })}
                  />
                </label>
              ))}
              <div className="sm:col-span-2">
                <button disabled={busy} className="gig-btn gig-btn-primary disabled:opacity-60">
                  {busy ? "Saving…" : "Save company profile"}
                </button>
              </div>
            </form>
          ) : null}

          {tab === "stock" ? (
            <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
              <form
                className="gig-card space-y-3 p-5"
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
                    setSavedNote("Stock movement posted.");
                  } catch (err) {
                    onError(err instanceof ApiError ? err.message : "Stock adjust failed");
                  }
                }}
              >
                <h3 className="font-bold">Post a stock movement</h3>
                <p className="text-sm text-[var(--gig-muted)]">
                  Every change writes a ledger row and an activity log entry — so balances stay explainable.
                </p>
                <label className="block text-sm font-medium">
                  Product
                  <select className={field} value={stockProduct} required onChange={(e) => setStockProduct(e.target.value)}>
                    <option value="">Select product…</option>
                    {products.map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.name} ({product.stock} on hand)
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-sm font-medium">
                  Type
                  <select className={field} value={stockKind} onChange={(e) => setStockKind(e.target.value)}>
                    <option value="receive">Supplier receive (+)</option>
                    <option value="count">Stock count</option>
                    <option value="waste">Waste / damage (−)</option>
                    <option value="adjustment">Manual adjustment</option>
                  </select>
                </label>
                <label className="block text-sm font-medium">
                  Quantity change
                  <input
                    className={field}
                    type="number"
                    value={stockDelta}
                    required
                    onChange={(e) => setStockDelta(e.target.value)}
                  />
                </label>
                <label className="block text-sm font-medium">
                  Reason
                  <input
                    className={field}
                    value={stockReason}
                    required
                    minLength={3}
                    placeholder="e.g. PO-1042 received"
                    onChange={(e) => setStockReason(e.target.value)}
                  />
                </label>
                <button className="gig-btn gig-btn-primary">Post to ledger</button>
              </form>
              <div className="gig-card overflow-hidden">
                <div className="border-b border-[var(--gig-border)] px-5 py-3 font-bold">Recent stock ledger</div>
                <ul className="max-h-[28rem] divide-y divide-[var(--gig-border)] overflow-auto">
                  {ledger.length === 0 ? (
                    <li className="gig-empty">No stock movements yet.</li>
                  ) : (
                    ledger.map((row) => (
                      <li key={row.id} className="px-5 py-3 text-sm">
                        <div className="flex justify-between gap-2">
                          <p className="font-semibold">{row.product_name || row.product_id}</p>
                          <p
                            className={`font-bold tabular-nums ${
                              row.delta >= 0 ? "text-[var(--gig-teal)]" : "text-[var(--gig-danger)]"
                            }`}
                          >
                            {row.delta >= 0 ? "+" : ""}
                            {row.delta}
                          </p>
                        </div>
                        <p className="mt-1 text-xs text-[var(--gig-muted)]">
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
              <div className="border-b border-[var(--gig-border)] px-5 py-3">
                <p className="font-bold">Recent activity</p>
                <p className="mt-1 text-sm text-[var(--gig-muted)]">Settings changes, stock posts and admin actions.</p>
              </div>
              <ul className="max-h-[36rem] divide-y divide-[var(--gig-border)] overflow-auto">
                {audit.length === 0 ? (
                  <li className="gig-empty">No audited actions yet.</li>
                ) : (
                  audit.map((row) => (
                    <li key={row.id} className="px-5 py-3 text-sm">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-semibold">{row.action.replaceAll(".", " · ")}</p>
                        <p className="text-xs text-[var(--gig-muted)]">{new Date(row.at).toLocaleString("en-GB")}</p>
                      </div>
                      <p className="mt-1 text-[var(--gig-muted)]">
                        {row.actor} · {row.entity}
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
              <div className="gig-card p-5">
                <h3 className="font-bold">Safe data cleanup plan</h3>
                <p className="mt-1 text-sm text-[var(--gig-muted)]">
                  Review first — nothing is changed until you explicitly apply a future migration step.
                </p>
                <ol className="mt-4 space-y-3">
                  {health.migration_plan.map((step) => (
                    <li key={step.step} className="rounded-xl border border-[var(--gig-border)] bg-[var(--gig-page)] px-4 py-3 text-sm">
                      <span className="font-semibold">
                        {step.step}. {step.title}
                      </span>
                      <p className="mt-1 text-[var(--gig-muted)]">{step.detail}</p>
                    </li>
                  ))}
                </ol>
                <button
                  type="button"
                  className="gig-btn gig-btn-secondary mt-4"
                  onClick={async () => {
                    try {
                      const result = await api.adminMigrationDryRun(token);
                      setDryRun(result.report);
                      setSavedNote("Dry-run ready.");
                    } catch (err) {
                      onError(err instanceof ApiError ? err.message : "Dry-run failed");
                    }
                  }}
                >
                  Run dry-run report
                </button>
              </div>
              {settings ? (
                <div className="gig-card p-5">
                  <h3 className="font-bold">Invoice adjustment types</h3>
                  <p className="mt-1 text-sm text-[var(--gig-muted)]">
                    These are paperwork lines — not sellable products.
                  </p>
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
                <div className="gig-card p-5 text-sm">
                  <p className="font-bold">Dry-run snapshot</p>
                  <p className="mt-1 text-[var(--gig-muted)]">
                    Generated {new Date(dryRun.generated_at).toLocaleString("en-GB")}
                  </p>
                  <pre className="mt-3 max-h-80 overflow-auto rounded-xl bg-[var(--gig-page)] p-3 text-xs">
                    {JSON.stringify(dryRun.samples, null, 2)}
                  </pre>
                </div>
              ) : null}
            </div>
          ) : null}

          {tab === "migrations" && !health ? <div className="gig-panel gig-empty">Loading data tools…</div> : null}
        </div>
      </div>
    </div>
  );
}
