"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { ApiError, api, money } from "@/lib/api";
import type { Customer, Order, Product } from "@/lib/types";
import { useAuth } from "@/components/providers";

const field = "mt-1 w-full border border-line bg-card px-3 py-2 text-sm outline-none focus:border-pine";

type Tab = "catalog" | "customers" | "orders";

const emptyForm = {
  name: "",
  description: "",
  price: "",
  category: "",
  stock: "",
  pack: "",
  unit: "",
  image: "",
  featured: false,
  active: true,
};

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
        <p className="mt-2 text-sm text-muted">Sign in to manage the catalog and customer approvals.</p>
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
          <button className="mt-5 bg-pine px-4 py-2.5 text-sm text-card disabled:opacity-60" disabled={busy}>
            Sign in
          </button>
        </form>
      </div>
    );
  }

  return <Dashboard token={adminToken} onSignOut={() => setAdminToken(null)} />;
}

function Dashboard({ token, onSignOut }: { token: string; onSignOut: () => void }) {
  const [tab, setTab] = useState<Tab>("catalog");
  const [products, setProducts] = useState<Product[]>([]);
  const [users, setUsers] = useState<Customer[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState<string | null>(null);

  async function load() {
    try {
      const [nextProducts, nextUsers, nextOrders] = await Promise.all([
        api.adminProducts(token),
        api.adminUsers(token),
        api.adminOrders(token),
      ]);
      setProducts(nextProducts);
      setUsers(nextUsers);
      setOrders(nextOrders);
      setError("");
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) onSignOut();
      setError(err instanceof ApiError ? err.message : "Could not load admin data");
    }
  }

  useEffect(() => {
    void load();
    // The token is fixed for this dashboard session.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function saveProduct(event: FormEvent) {
    event.preventDefault();
    const body = {
      name: form.name,
      description: form.description,
      price: Number(form.price),
      category: form.category,
      stock: Number(form.stock),
      pack: form.pack,
      unit: form.unit,
      image: form.image,
      featured: form.featured,
      active: form.active,
    };
    try {
      if (editing) await api.updateProduct(token, editing, body);
      else await api.createProduct(token, body);
      setForm(emptyForm);
      setEditing(null);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save the product");
    }
  }

  function edit(product: Product) {
    setEditing(product.id);
    setForm({
      name: product.name,
      description: product.description,
      price: String(product.price),
      category: product.category,
      stock: String(product.stock),
      pack: product.pack || "",
      unit: product.unit || "",
      image: product.image,
      featured: product.featured,
      active: product.active,
    });
    setTab("catalog");
  }

  const pending = users.filter((user) => user.status === "pending").length;

  return (
    <div className="min-h-screen">
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <div>
            <p className="text-2xl font-black uppercase">Gig Food Service admin</p>
            <p className="text-xs text-muted">
              {products.length} products · {pending} waiting for approval
            </p>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <Link href="/" className="text-muted">
              View shop
            </Link>
            <button onClick={onSignOut}>Sign out</button>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-5 py-8">
        <div className="flex gap-2">
          {(
            [
              ["catalog", "Catalog"],
              ["customers", "Customers"],
              ["orders", "Orders"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`border px-3 py-1.5 text-sm ${tab === id ? "border-pine bg-pine text-card" : "border-line bg-card"}`}
            >
              {label}
            </button>
          ))}
        </div>
        {error ? <p className="mt-4 text-sm text-clay">{error}</p> : null}

        {tab === "customers" ? (
          <ul className="mt-6 divide-y divide-line border-y border-line">
            {users.length === 0 ? <li className="py-6 text-sm text-muted">No customer accounts yet.</li> : null}
            {[...users]
              .sort((a, b) => Number(a.status !== "pending") - Number(b.status !== "pending"))
              .map((user) => (
                <li key={user.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-medium">{user.name || "Unnamed"}</p>
                    <p className="text-sm text-muted">{user.email}</p>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <span className={user.status === "pending" ? "text-clay" : "text-muted"}>{user.status}</span>
                    {user.status !== "approved" ? (
                      <button
                        className="bg-pine px-3 py-1.5 text-card"
                        onClick={async () => {
                          await api.approveUser(token, user.id);
                          await load();
                        }}
                      >
                        Approve
                      </button>
                    ) : null}
                    {user.status !== "rejected" ? (
                      <button
                        className="border border-line px-3 py-1.5"
                        onClick={async () => {
                          await api.rejectUser(token, user.id);
                          await load();
                        }}
                      >
                        {user.status === "approved" ? "Revoke" : "Reject"}
                      </button>
                    ) : null}
                  </div>
                </li>
              ))}
          </ul>
        ) : null}

        {tab === "catalog" ? (
          <div className="mt-6 grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
            <form onSubmit={saveProduct} className="border border-line bg-card p-5">
              <h2 className="font-black text-2xl">{editing ? "Edit product" : "New product"}</h2>
              <label className="mt-4 block text-sm">
                Name
                <input className={field} value={form.name} required onChange={(event) => setForm({ ...form, name: event.target.value })} />
              </label>
              <label className="mt-3 block text-sm">
                Category
                <input className={field} value={form.category} required onChange={(event) => setForm({ ...form, category: event.target.value })} />
              </label>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <label className="block text-sm">
                  Pack
                  <input className={field} value={form.pack} onChange={(event) => setForm({ ...form, pack: event.target.value })} placeholder="e.g. 24 x 330ml" />
                </label>
                <label className="block text-sm">
                  Unit note
                  <input className={field} value={form.unit} onChange={(event) => setForm({ ...form, unit: event.target.value })} placeholder="e.g. 40p each" />
                </label>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <label className="block text-sm">
                  Price
                  <input className={field} type="number" min="0" step="0.01" value={form.price} required onChange={(event) => setForm({ ...form, price: event.target.value })} />
                </label>
                <label className="block text-sm">
                  Stock
                  <input className={field} type="number" min="0" value={form.stock} required onChange={(event) => setForm({ ...form, stock: event.target.value })} />
                </label>
              </div>
              <label className="mt-3 block text-sm">
                Image path or URL
                <input className={field} value={form.image} onChange={(event) => setForm({ ...form, image: event.target.value })} placeholder="/products/item.svg" />
              </label>
              {form.image ? (
                <div className="mt-3 overflow-hidden rounded-xl border border-line bg-background">
                  <img src={form.image} alt="" className="mx-auto h-36 object-contain p-2" />
                </div>
              ) : null}
              <label className="mt-3 block text-sm">
                Description
                <textarea className={field} rows={3} value={form.description} required onChange={(event) => setForm({ ...form, description: event.target.value })} />
              </label>
              <label className="mt-3 flex items-center gap-2 text-sm">
                <input type="checkbox" checked={form.featured} onChange={(event) => setForm({ ...form, featured: event.target.checked })} />
                Featured on homepage
              </label>
              <label className="mt-2 flex items-center gap-2 text-sm">
                <input type="checkbox" checked={form.active} onChange={(event) => setForm({ ...form, active: event.target.checked })} />
                Visible in the shop
              </label>
              <div className="mt-4 flex gap-3">
                <button className="bg-pine px-4 py-2 text-sm text-card">{editing ? "Save changes" : "Add product"}</button>
                {editing ? (
                  <button
                    type="button"
                    className="text-sm text-muted"
                    onClick={() => {
                      setEditing(null);
                      setForm(emptyForm);
                    }}
                  >
                    Cancel
                  </button>
                ) : null}
              </div>
            </form>
            <ul className="divide-y divide-line border-y border-line">
              {products.map((product) => (
                <li key={product.id} className="flex items-center gap-4 py-3">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-line bg-card">
                    {product.image ? <img src={product.image} alt="" className="h-full w-full object-contain p-1" /> : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate">{product.name}</p>
                    <p className="text-sm text-muted">
                      {product.category}
                      {product.pack ? ` · ${product.pack}` : ""} · {money(product.price)} · {product.stock} in stock
                      {product.featured ? " · featured" : ""}
                      {product.active ? "" : " · hidden"}
                    </p>
                  </div>
                  <div className="flex gap-3 text-sm">
                    <button onClick={() => edit(product)}>Edit</button>
                    <button
                      className="text-clay"
                      onClick={async () => {
                        if (!window.confirm(`Remove ${product.name}?`)) return;
                        await api.deleteProduct(token, product.id);
                        await load();
                      }}
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {tab === "orders" ? (
          <ul className="mt-6 divide-y divide-line border-y border-line">
            {orders.length === 0 ? <li className="py-6 text-sm text-muted">No orders yet.</li> : null}
            {orders.map((order) => (
              <li key={order.id} className="py-4">
                <div className="flex items-baseline justify-between gap-4">
                  <p className="font-black text-2xl">{order.number}</p>
                  <p>{money(order.total)}</p>
                </div>
                <p className="mt-1 text-sm text-muted">
                  {order.name} · {order.email}
                </p>
                <p className="mt-2 text-sm">{order.items.map((item) => `${item.name} × ${item.quantity}`).join(", ")}</p>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
