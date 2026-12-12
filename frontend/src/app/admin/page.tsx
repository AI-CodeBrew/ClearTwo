"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { Inter, Space_Grotesk } from "next/font/google";
import { ApiError, api } from "@/lib/api";
import type {
  AdminHealth,
  AdminOverview,
  AuditEntry,
  CrmSettings,
  Customer,
  Order,
  Product,
  StockLedgerEntry,
} from "@/lib/types";
import { useAuth } from "@/components/providers";
import { ControlCentrePanel } from "@/components/admin/control-centre";
import { LegacyCatalogPanel, LegacyCustomersPanel, LegacyOrdersPanel } from "@/components/admin/legacy-panels";
import { OverviewPanel } from "@/components/admin/overview-panel";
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

const NAV: { id: Section; label: string; adminOnly?: boolean; soon?: boolean }[] = [
  { id: "overview", label: "Overview" },
  { id: "orders", label: "Orders & invoices" },
  { id: "deliveries", label: "Deliveries & routes", soon: true },
  { id: "customers", label: "Customers" },
  { id: "catalog", label: "Products & stock" },
  { id: "suppliers", label: "Suppliers & purchasing", soon: true },
  { id: "payments", label: "Payments & expenses", soon: true },
  { id: "reports", label: "Reports", soon: true },
  { id: "control", label: "Admin control centre", adminOnly: true },
];

const field =
  "mt-1 w-full rounded-xl border border-line bg-card px-3 py-2.5 text-sm outline-none focus:border-pine";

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
    return <div className="min-h-screen bg-background" />;
  }

  if (!adminToken) {
    return (
      <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-5">
        <Link href="/" className="text-3xl font-black uppercase">
          <span className="text-ink">Gig </span>
          <span className="text-pine">Food </span>
          <span className="text-ink">Service</span>
        </Link>
        <h1 className="mt-6 text-4xl font-black uppercase">Admin</h1>
        <p className="mt-2 text-sm text-muted">Sign in to the GIG wholesale control portal.</p>
        <form onSubmit={signIn} className="mt-6">
          <label className="block text-sm">
            Email
            <input
              className={field}
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="username"
              required
            />
          </label>
          <label className="mt-4 block text-sm">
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
          {error ? <p className="mt-3 text-sm text-clay">{error}</p> : null}
          <button className="mt-5 min-h-11 bg-pine px-4 py-2.5 text-sm text-card disabled:opacity-60" disabled={busy}>
            Sign in
          </button>
        </form>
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
  const [days, setDays] = useState(7);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  async function load(nextDays = days) {
    try {
      const [nextProducts, nextUsers, nextOrders, nextOverview, nextHealth, nextSettings, nextAudit, nextLedger] =
        await Promise.all([
          api.adminProducts(token),
          api.adminUsers(token),
          api.adminOrders(token),
          api.adminOverview(token, nextDays),
          api.adminHealth(token),
          api.adminCrmSettings(token),
          api.adminAudit(token, 80),
          api.adminStockLedger(token, 80),
        ]);
      setProducts(nextProducts);
      setUsers(nextUsers);
      setOrders(nextOrders);
      setOverview(nextOverview);
      setHealth(nextHealth);
      setSettings(nextSettings);
      setAudit(nextAudit);
      setLedger(nextLedger);
      setError("");
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) onSignOut();
      setError(err instanceof ApiError ? err.message : "Could not load admin data");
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

  function openSection(id: Section) {
    setSection(id);
    setMobileNav(false);
    setSearch("");
  }

  return (
    <div className="gig-admin flex min-h-screen">
      <aside className="hidden w-64 shrink-0 flex-col bg-[var(--gig-sidebar)] text-white lg:flex">
        <div className="border-b border-white/10 px-5 py-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-teal-200">GIG Whole System</p>
          <p className="mt-1 text-lg font-bold">CRM Admin</p>
          <p className="mt-1 text-xs text-white/60">
            {products.length} products · {pending} pending
          </p>
        </div>
        <nav className="flex-1 space-y-1 p-3">
          {NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => openSection(item.id)}
              className={`flex min-h-11 w-full items-center justify-between rounded-xl px-3 text-left text-sm font-semibold ${
                section === item.id ? "bg-teal-700 text-white" : "text-white/80 hover:bg-white/10"
              }`}
            >
              <span>{item.label}</span>
              {item.soon ? <span className="text-[10px] uppercase text-white/40">Soon</span> : null}
            </button>
          ))}
        </nav>
        <div className="space-y-2 border-t border-white/10 p-4 text-sm">
          <Link href="/" className="block text-white/70 hover:text-white">
            View shop
          </Link>
          <button type="button" onClick={onSignOut} className="text-white/70 hover:text-white">
            Sign out
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 border-b border-[var(--gig-border)] bg-white/95 backdrop-blur">
          <div className="flex flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
            <button
              type="button"
              className="min-h-10 rounded-xl border border-[var(--gig-border)] px-3 text-sm font-semibold lg:hidden"
              onClick={() => setMobileNav((value) => !value)}
            >
              Menu
            </button>
            <div className="relative min-w-0 flex-1">
              <input
                id="gig-admin-search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search customers, invoices, products… (Ctrl+K)"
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
                      className="block w-full px-4 py-2 text-left text-sm hover:bg-[var(--gig-page)]"
                      onClick={() => openSection("customers")}
                    >
                      Customer · {user.name || user.email}
                    </button>
                  ))}
                  {searchHits.products.map((product) => (
                    <button
                      key={product.id}
                      type="button"
                      className="block w-full px-4 py-2 text-left text-sm hover:bg-[var(--gig-page)]"
                      onClick={() => openSection("catalog")}
                    >
                      Product · {product.name}
                    </button>
                  ))}
                  {searchHits.orders.map((order) => (
                    <button
                      key={order.id}
                      type="button"
                      className="block w-full px-4 py-2 text-left text-sm hover:bg-[var(--gig-page)]"
                      onClick={() => openSection("orders")}
                    >
                      Order · {order.number}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
            <button
              type="button"
              className="min-h-10 rounded-full bg-[var(--gig-teal)] px-4 text-sm font-semibold text-white"
              onClick={() => openSection("orders")}
            >
              + New order
            </button>
            <button
              type="button"
              className="min-h-10 rounded-full border border-[var(--gig-border)] px-4 text-sm font-semibold"
              onClick={() => openSection("orders")}
            >
              Record payment
            </button>
          </div>
          {mobileNav ? (
            <div className="border-t border-[var(--gig-border)] bg-white px-3 py-2 lg:hidden">
              <div className="grid grid-cols-2 gap-2">
                {NAV.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => openSection(item.id)}
                    className={`min-h-11 rounded-xl px-3 text-left text-sm font-semibold ${
                      section === item.id ? "bg-[var(--gig-sidebar)] text-white" : "bg-[var(--gig-page)]"
                    }`}
                  >
                    {item.label}
                    {item.soon ? " *" : ""}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6">
          {error ? <p className="mb-4 text-sm text-[var(--gig-danger)]">{error}</p> : null}

          {section === "overview" ? (
            <OverviewPanel
              overview={overview}
              days={days}
              onDaysChange={(value) => {
                setDays(value);
                void load(value);
              }}
              onOpenSection={(id) => openSection(id as Section)}
            />
          ) : null}

          {section === "catalog" ? (
            <div className="space-y-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--gig-muted)]">Products & stock</p>
                <h2 className="mt-1 text-3xl font-bold">Catalog (existing tools)</h2>
                <p className="mt-1 text-sm text-[var(--gig-muted)]">
                  Same create / edit / delete flow as before. Use Admin Control Centre → Stock tools for ledger-based receives.
                </p>
              </div>
              <LegacyCatalogPanel token={token} products={products} onRefresh={load} onError={setError} />
            </div>
          ) : null}

          {section === "customers" ? (
            <div className="space-y-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--gig-muted)]">Customers</p>
                <h2 className="mt-1 text-3xl font-bold">Trade accounts</h2>
                <p className="mt-1 text-sm text-[var(--gig-muted)]">Approve / reject stays here — unchanged.</p>
              </div>
              <LegacyCustomersPanel token={token} users={users} onRefresh={load} onError={setError} />
            </div>
          ) : null}

          {section === "orders" ? (
            <div className="space-y-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--gig-muted)]">Orders & invoices</p>
                <h2 className="mt-1 text-3xl font-bold">Orders</h2>
                <p className="mt-1 text-sm text-[var(--gig-muted)]">
                  Existing order list kept. Newest first. Full order-entry / payment allocation comes next.
                </p>
              </div>
              <LegacyOrdersPanel orders={orders} />
            </div>
          ) : null}

          {section === "control" ? (
            <ControlCentrePanel
              token={token}
              health={health}
              settings={settings}
              audit={audit}
              ledger={ledger}
              products={products}
              onRefresh={load}
              onError={setError}
            />
          ) : null}

          {["deliveries", "suppliers", "payments", "reports"].includes(section) ? (
            <div className="gig-card p-8">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--gig-muted)]">Coming next</p>
              <h2 className="mt-2 text-3xl font-bold capitalize">{section.replace("-", " ")}</h2>
              <p className="mt-3 max-w-xl text-sm text-[var(--gig-muted)]">
                Sidebar slot reserved so the information architecture matches the GIG CRM brief. Foundations (settings,
                audit, stock ledger, health checklist) are already live under Admin Control Centre.
              </p>
              <button
                type="button"
                className="mt-5 min-h-11 rounded-full bg-[var(--gig-teal)] px-4 text-sm font-semibold text-white"
                onClick={() => openSection("control")}
              >
                Open Admin Control Centre
              </button>
            </div>
          ) : null}
        </main>
      </div>
    </div>
  );
}
