"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { Inter, Space_Grotesk } from "next/font/google";
import { ApiError, api } from "@/lib/api";
import type {
  AdminHealth,
  AdminOverview,
  AuditEntry,
  CrmDemoData,
  CrmSettings,
  Customer,
  Order,
  Product,
  StockLedgerEntry,
} from "@/lib/types";
import { useAuth } from "@/components/providers";
import { ControlCentrePanel } from "@/components/admin/control-centre";
import { FALLBACK_DEMO, FALLBACK_OVERVIEW, withDemoSettings } from "@/components/admin/demo-fallback";
import {
  DeliveriesDemoPanel,
  PaymentsDemoPanel,
  ReportsDemoPanel,
  SuppliersDemoPanel,
} from "@/components/admin/demo-panels";
import { LegacyCatalogPanel, LegacyCustomersPanel, LegacyOrdersPanel } from "@/components/admin/legacy-panels";
import { OverviewPanel } from "@/components/admin/overview-panel";
import { SectionHeader } from "@/components/admin/section-header";
import "@/components/admin/admin-theme.css";

const adminSans = Inter({
  subsets: ["latin"],
  variable: "--font-admin-sans",
});

const adminDisplay = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-admin-display",
});

type Section =
  | "overview"
  | "orders"
  | "customers"
  | "catalog"
  | "control"
  | "deliveries"
  | "suppliers"
  | "payments"
  | "reports";

type NavItem = { id: Section; label: string; hint?: string };

const NAV_GROUPS: { title: string; items: NavItem[] }[] = [
  {
    title: "Today",
    items: [{ id: "overview", label: "Overview", hint: "What needs attention" }],
  },
  {
    title: "Trading",
    items: [
      { id: "orders", label: "Orders & invoices" },
      { id: "customers", label: "Customers" },
      { id: "catalog", label: "Products & stock" },
    ],
  },
  {
    title: "Operations",
    items: [
      { id: "deliveries", label: "Deliveries & routes" },
      { id: "payments", label: "Payments & expenses" },
      { id: "suppliers", label: "Suppliers & purchasing" },
      { id: "reports", label: "Reports" },
    ],
  },
  {
    title: "Setup",
    items: [{ id: "control", label: "Control centre", hint: "Company, routes, rules" }],
  },
];

const flatNav = NAV_GROUPS.flatMap((group) => group.items);

const field =
  "mt-1.5 w-full rounded-xl border border-[var(--gig-border)] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[var(--gig-teal)]";

export default function AdminPage() {
  const { adminToken, setAdminToken } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  async function signIn(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await api.adminLogin(email, password);
      setAdminToken(result.token);
      setEmail("");
      setPassword("");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not sign in");
    } finally {
      setBusy(false);
    }
  }

  if (!mounted) {
    return <div className="min-h-screen bg-[var(--gig-page,#eef1f5)]" />;
  }

  if (!adminToken) {
    return (
      <div className={`${adminSans.variable} ${adminDisplay.variable} gig-admin`}>
        <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-5 py-10">
          <div className="gig-panel overflow-hidden">
            <div className="border-b border-[var(--gig-border)] bg-[var(--gig-sidebar)] px-6 py-6 text-white">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-teal-200">GIG Whole System</p>
              <h1 className="mt-2 text-2xl font-bold tracking-tight">Wholesale portal</h1>
              <p className="mt-2 text-sm text-white/65">Sign in to manage orders, customers, stock and deliveries.</p>
            </div>
            <form onSubmit={signIn} className="space-y-4 px-6 py-6">
              <label className="block text-sm font-medium">
                Work email
                <input
                  className={field}
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="username"
                  placeholder="you@company.com"
                  required
                />
              </label>
              <label className="block text-sm font-medium">
                Password
                <input
                  className={field}
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  required
                />
              </label>
              {error ? <p className="text-sm text-[var(--gig-danger)]">{error}</p> : null}
              <button className="gig-btn gig-btn-primary w-full disabled:opacity-60" disabled={busy}>
                {busy ? "Signing in…" : "Sign in to portal"}
              </button>
              <Link href="/" className="block text-center text-sm text-[var(--gig-muted)] hover:text-[var(--gig-ink)]">
                ← Back to shop
              </Link>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`${adminSans.variable} ${adminDisplay.variable}`}>
      <Dashboard token={adminToken} onSignOut={() => setAdminToken(null)} />
    </div>
  );
}

function Dashboard({ token, onSignOut }: { token: string; onSignOut: () => void }) {
  const [section, setSection] = useState<Section>("overview");
  const [mobileNav, setMobileNav] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [users, setUsers] = useState<Customer[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [health, setHealth] = useState<AdminHealth | null>(null);
  const [settings, setSettings] = useState<CrmSettings | null>(null);
  const [audit, setAudit] = useState<AuditEntry[]>([]);
  const [ledger, setLedger] = useState<StockLedgerEntry[]>([]);
  const [demo, setDemo] = useState<CrmDemoData | null>(null);
  const [days, setDays] = useState(7);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [seedBusy, setSeedBusy] = useState(false);
  const [liveReady, setLiveReady] = useState(false);

  async function load(nextDays = days) {
    try {
      const [nextOverview, nextProducts, nextUsers, nextOrders] = await Promise.all([
        api.adminOverview(token, nextDays),
        api.adminProducts(token),
        api.adminUsers(token),
        api.adminOrders(token),
      ]);
      setOverview(nextOverview);
      setProducts(nextProducts);
      setUsers(nextUsers);
      setOrders(nextOrders);
      setLiveReady(true);
      setError("");

      void Promise.all([
        api.adminCrmSettings(token),
        api.adminHealth(token),
        api.adminAudit(token, 80),
        api.adminStockLedger(token, 80),
        api.adminDemo(token),
      ])
        .then(([nextSettings, nextHealth, nextAudit, nextLedger, nextDemo]) => {
          setSettings(nextSettings);
          setHealth(nextHealth);
          setAudit(nextAudit);
          setLedger(nextLedger);
          setDemo(nextDemo);
        })
        .catch((err) => {
          if (err instanceof ApiError && err.status === 401) onSignOut();
        });
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) onSignOut();
      setError(err instanceof ApiError ? err.message : "Could not load admin data");
    }
  }

  async function refreshDemo(force = false) {
    setSeedBusy(true);
    try {
      await api.adminSeedDemo(token, force);
      const [nextSettings, nextAudit, nextLedger, nextDemo, nextOverview, nextHealth] = await Promise.all([
        api.adminCrmSettings(token),
        api.adminAudit(token, 80),
        api.adminStockLedger(token, 80),
        api.adminDemo(token),
        api.adminOverview(token, days),
        api.adminHealth(token),
      ]);
      setSettings(nextSettings);
      setAudit(nextAudit);
      setLedger(nextLedger);
      setDemo(nextDemo);
      setOverview(nextOverview);
      setHealth(nextHealth);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not refresh sample data");
    } finally {
      setSeedBusy(false);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        document.getElementById("gig-admin-search")?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const pending = users.filter((user) => user.status === "pending").length;
  const unpaidOrders = orders.filter((order) => ["placed", "unpaid", "part_paid"].includes(order.status)).length;
  const displaySettings = withDemoSettings(settings);
  const displayDemo = demo ?? FALLBACK_DEMO;
  const overviewSource = overview ?? FALLBACK_OVERVIEW;
  const displayOverview = {
    ...overviewSource,
    routes_this_week:
      overviewSource.routes_this_week?.length > 0
        ? overviewSource.routes_this_week
        : (displaySettings?.routes || []).map((route) => ({
            ...route,
            is_today: route.weekday.toLowerCase() === overviewSource.today_weekday.toLowerCase(),
          })),
  };
  const needle = search.trim().toLowerCase();
  const searchHits = needle
    ? {
        customers: users
          .filter((user) =>
            [user.name, user.email, user.business_name, user.mobile, user.postcode]
              .filter(Boolean)
              .join(" ")
              .toLowerCase()
              .includes(needle),
          )
          .slice(0, 6),
        products: products
          .filter((product) =>
            [product.name, product.category, product.pack].filter(Boolean).join(" ").toLowerCase().includes(needle),
          )
          .slice(0, 6),
        orders: orders
          .filter((order) =>
            [order.number, order.name, order.email].filter(Boolean).join(" ").toLowerCase().includes(needle),
          )
          .slice(0, 6),
      }
    : null;

  const currentLabel = flatNav.find((item) => item.id === section)?.label || "Portal";

  function openSection(id: Section) {
    setSection(id);
    setMobileNav(false);
    setSearch("");
  }

  return (
    <div className="gig-admin flex min-h-screen">
      <aside className="hidden w-[17.5rem] shrink-0 flex-col bg-[var(--gig-sidebar)] text-white lg:flex">
        <div className="border-b border-white/10 px-5 py-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-teal-200/90">GIG Whole System</p>
          <p className="mt-1 text-lg font-bold tracking-tight">Wholesale portal</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white/80">
              {products.length || overviewSource.kpis.products} products
            </span>
            <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white/80">
              {pending} pending
            </span>
            {!liveReady ? (
              <span className="rounded-full bg-amber-400/20 px-2.5 py-1 text-[11px] font-semibold text-amber-100">
                Preview
              </span>
            ) : null}
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto px-2 pb-4 pt-1">
          {NAV_GROUPS.map((group) => (
            <div key={group.title}>
              <p className="gig-nav-group">{group.title}</p>
              <div className="space-y-0.5 px-1">
                {group.items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => openSection(item.id)}
                    className={`gig-nav-item ${section === item.id ? "is-active" : ""}`}
                  >
                    <span>{item.label}</span>
                    {item.id === "customers" && pending > 0 ? (
                      <span className="rounded-full bg-amber-400/90 px-1.5 py-0.5 text-[10px] font-bold text-slate-900">
                        {pending}
                      </span>
                    ) : null}
                    {item.id === "orders" && unpaidOrders > 0 ? (
                      <span className="rounded-full bg-white/15 px-1.5 py-0.5 text-[10px] font-bold">{unpaidOrders}</span>
                    ) : null}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </nav>
        <div className="space-y-1 border-t border-white/10 p-4 text-sm">
          <Link href="/" className="block rounded-lg px-2 py-2 text-white/70 hover:bg-white/5 hover:text-white">
            View customer shop
          </Link>
          <button
            type="button"
            onClick={onSignOut}
            className="block w-full rounded-lg px-2 py-2 text-left text-white/70 hover:bg-white/5 hover:text-white"
          >
            Sign out
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 border-b border-[var(--gig-border)] bg-white/90 backdrop-blur-md">
          <div className="flex flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
            <button
              type="button"
              className="gig-btn gig-btn-secondary lg:hidden"
              onClick={() => setMobileNav((value) => !value)}
            >
              Menu
            </button>
            <div className="hidden min-w-0 sm:block lg:max-w-[11rem]">
              <p className="truncate text-xs font-semibold uppercase tracking-[0.12em] text-[var(--gig-muted)]">
                Now viewing
              </p>
              <p className="truncate text-sm font-bold">{currentLabel}</p>
            </div>
            <div className="relative min-w-0 flex-1">
              <input
                id="gig-admin-search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search customers, invoices, products… ⌘K"
                className="w-full rounded-full border border-[var(--gig-border)] bg-[var(--gig-page)] px-4 py-2.5 text-sm outline-none focus:border-[var(--gig-teal)]"
              />
              {searchHits ? (
                <div className="absolute left-0 right-0 top-full z-30 mt-2 max-h-80 overflow-auto rounded-2xl border border-[var(--gig-border)] bg-white shadow-lg">
                  {!searchHits.customers.length && !searchHits.products.length && !searchHits.orders.length ? (
                    <p className="px-4 py-3 text-sm text-[var(--gig-muted)]">No matches.</p>
                  ) : null}
                  {searchHits.customers.map((user) => (
                    <button
                      key={user.id}
                      type="button"
                      className="block w-full px-4 py-2.5 text-left text-sm hover:bg-[var(--gig-page)]"
                      onClick={() => openSection("customers")}
                    >
                      <span className="text-[var(--gig-muted)]">Customer · </span>
                      {user.name || user.email}
                    </button>
                  ))}
                  {searchHits.products.map((product) => (
                    <button
                      key={product.id}
                      type="button"
                      className="block w-full px-4 py-2.5 text-left text-sm hover:bg-[var(--gig-page)]"
                      onClick={() => openSection("catalog")}
                    >
                      <span className="text-[var(--gig-muted)]">Product · </span>
                      {product.name}
                    </button>
                  ))}
                  {searchHits.orders.map((order) => (
                    <button
                      key={order.id}
                      type="button"
                      className="block w-full px-4 py-2.5 text-left text-sm hover:bg-[var(--gig-page)]"
                      onClick={() => openSection("orders")}
                    >
                      <span className="text-[var(--gig-muted)]">Order · </span>
                      {order.number}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
            <button type="button" className="gig-btn gig-btn-primary" onClick={() => openSection("orders")}>
              + New order
            </button>
            <button type="button" className="gig-btn gig-btn-secondary hidden sm:inline-flex" onClick={() => openSection("payments")}>
              Record payment
            </button>
            <button
              type="button"
              disabled={seedBusy}
              className="gig-btn gig-btn-ghost hidden md:inline-flex disabled:opacity-60"
              onClick={() => void refreshDemo(true)}
              title="Refresh sample operational data for walkthroughs"
            >
              {seedBusy ? "Refreshing…" : "Refresh sample data"}
            </button>
          </div>
          {mobileNav ? (
            <div className="border-t border-[var(--gig-border)] bg-white px-3 py-3 lg:hidden">
              {NAV_GROUPS.map((group) => (
                <div key={group.title} className="mb-3">
                  <p className="mb-1.5 px-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--gig-muted)]">
                    {group.title}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {group.items.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => openSection(item.id)}
                        className={`min-h-11 rounded-xl px-3 text-left text-sm font-semibold ${
                          section === item.id ? "bg-[var(--gig-sidebar)] text-white" : "bg-[var(--gig-page)]"
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {error ? (
            <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-[var(--gig-danger)]">
              {error}
            </div>
          ) : null}
          {!liveReady ? (
            <div className="mb-4 rounded-2xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-900">
              Showing a live-style preview while the portal finishes syncing. Numbers update automatically.
            </div>
          ) : null}

          {section === "overview" ? (
            <OverviewPanel
              overview={displayOverview}
              days={days}
              onDaysChange={(value) => {
                setDays(value);
                void load(value);
              }}
              onOpenSection={(id) => openSection(id as Section)}
            />
          ) : null}

          {section === "catalog" ? (
            <div>
              <SectionHeader
                eyebrow="Trading"
                title="Products & stock"
                description="Add and edit catalogue lines, pack sizes and on-hand quantities. Use Control centre → Stock tools when you need a full ledger receive or waste entry."
              />
              <LegacyCatalogPanel token={token} products={products} onRefresh={load} onError={setError} />
            </div>
          ) : null}

          {section === "customers" ? (
            <div>
              <SectionHeader
                eyebrow="Trading"
                title="Customers"
                description="Approve new trade accounts and keep an eye on who can place wholesale orders."
                actions={
                  pending > 0 ? (
                    <span className="gig-chip gig-chip-warn">{pending} waiting for approval</span>
                  ) : (
                    <span className="gig-chip gig-chip-ok">All clear</span>
                  )
                }
              />
              <LegacyCustomersPanel token={token} users={users} onRefresh={load} onError={setError} />
            </div>
          ) : null}

          {section === "orders" ? (
            <div>
              <SectionHeader
                eyebrow="Trading"
                title="Orders & invoices"
                description="Latest wholesale orders, totals and line items. Open a row to follow up on payment or delivery."
                actions={
                  <button type="button" className="gig-btn gig-btn-primary" onClick={() => openSection("payments")}>
                    Take payment
                  </button>
                }
              />
              <LegacyOrdersPanel orders={orders} />
            </div>
          ) : null}

          {section === "control" ? (
            <ControlCentrePanel
              token={token}
              health={health}
              settings={displaySettings}
              audit={audit}
              ledger={ledger}
              products={products}
              onRefresh={load}
              onError={setError}
              onSeedDemo={() => void refreshDemo(true)}
              seedBusy={seedBusy}
            />
          ) : null}

          {section === "deliveries" ? <DeliveriesDemoPanel demo={displayDemo} settings={displaySettings} /> : null}
          {section === "suppliers" ? <SuppliersDemoPanel demo={displayDemo} /> : null}
          {section === "payments" ? <PaymentsDemoPanel demo={displayDemo} /> : null}
          {section === "reports" ? <ReportsDemoPanel demo={displayDemo} /> : null}
        </main>
      </div>
    </div>
  );
}
