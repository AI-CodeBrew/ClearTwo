"use client";

import { FormEvent, useState } from "react";
import { ApiError, api, money } from "@/lib/api";
import type { Customer, Order, Product } from "@/lib/types";

const field =
  "mt-1 w-full rounded-xl border border-[var(--gig-border)] bg-white px-3 py-2.5 text-sm outline-none focus:border-[var(--gig-teal)]";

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

/** Existing Catalog / Customers / Orders behaviour — unchanged, restyled to match CRM shell. */
export function LegacyCatalogPanel({
  token,
  products,
  onRefresh,
  onError,
}: {
  token: string;
  products: Product[];
  onRefresh: () => Promise<void>;
  onError: (message: string) => void;
}) {
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState<string | null>(null);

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
      await onRefresh();
    } catch (err) {
      onError(err instanceof ApiError ? err.message : "Could not save the product");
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
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
      <form onSubmit={saveProduct} className="gig-card p-5">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--gig-muted)]">Legacy catalog</p>
        <h2 className="mt-1 text-2xl font-bold">{editing ? "Edit product" : "New product"}</h2>
        <label className="mt-4 block text-sm">
          Name
          <input className={field} value={form.name} required onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </label>
        <label className="mt-3 block text-sm">
          Category
          <input className={field} value={form.category} required onChange={(e) => setForm({ ...form, category: e.target.value })} />
        </label>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <label className="block text-sm">
            Pack
            <input className={field} value={form.pack} onChange={(e) => setForm({ ...form, pack: e.target.value })} />
          </label>
          <label className="block text-sm">
            Unit note
            <input className={field} value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} />
          </label>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <label className="block text-sm">
            Price
            <input
              className={field}
              type="number"
              min="0"
              step="0.01"
              value={form.price}
              required
              onChange={(e) => setForm({ ...form, price: e.target.value })}
            />
          </label>
          <label className="block text-sm">
            Stock
            <input
              className={field}
              type="number"
              min="0"
              value={form.stock}
              required
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
            />
          </label>
        </div>
        <label className="mt-3 block text-sm">
          Image path or URL
          <input className={field} value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
        </label>
        {form.image ? (
          <div className="mt-3 overflow-hidden rounded-xl border border-[var(--gig-border)] bg-[var(--gig-page)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={form.image} alt="" className="mx-auto h-36 object-contain p-2" />
          </div>
        ) : null}
        <label className="mt-3 block text-sm">
          Description
          <textarea
            className={field}
            rows={3}
            value={form.description}
            required
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </label>
        <label className="mt-3 flex min-h-11 items-center gap-2 text-sm">
          <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} />
          Featured on homepage
        </label>
        <label className="mt-1 flex min-h-11 items-center gap-2 text-sm">
          <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
          Visible in the shop
        </label>
        <div className="mt-4 flex gap-3">
          <button className="min-h-11 rounded-full bg-[var(--gig-teal)] px-4 py-2 text-sm font-semibold text-white">
            {editing ? "Save changes" : "Add product"}
          </button>
          {editing ? (
            <button
              type="button"
              className="min-h-11 text-sm text-[var(--gig-muted)]"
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
      <ul className="gig-card divide-y divide-[var(--gig-border)] overflow-hidden">
        {products.map((product) => (
          <li key={product.id} className="flex items-center gap-4 px-4 py-3">
            <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-[var(--gig-border)] bg-white">
              {product.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={product.image} alt="" className="h-full w-full object-contain p-1" />
              ) : null}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{product.name}</p>
              <p className="text-sm text-[var(--gig-muted)]">
                {product.category}
                {product.pack ? ` · ${product.pack}` : ""} · {money(product.price)} · {product.stock} in stock
                {product.featured ? " · featured" : ""}
                {product.active ? "" : " · hidden"}
              </p>
            </div>
            <div className="flex gap-3 text-sm">
              <button className="min-h-10 font-semibold text-[var(--gig-teal)]" onClick={() => edit(product)}>
                Edit
              </button>
              <button
                className="min-h-10 text-[var(--gig-danger)]"
                onClick={async () => {
                  if (!window.confirm(`Remove ${product.name}?`)) return;
                  try {
                    await api.deleteProduct(token, product.id);
                    await onRefresh();
                  } catch (err) {
                    onError(err instanceof ApiError ? err.message : "Could not delete");
                  }
                }}
              >
                Remove
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function LegacyCustomersPanel({
  token,
  users,
  onRefresh,
  onError,
}: {
  token: string;
  users: Customer[];
  onRefresh: () => Promise<void>;
  onError: (message: string) => void;
}) {
  return (
    <ul className="gig-card divide-y divide-[var(--gig-border)] overflow-hidden">
      {users.length === 0 ? <li className="px-4 py-6 text-sm text-[var(--gig-muted)]">No customer accounts yet.</li> : null}
      {[...users]
        .sort((a, b) => Number(a.status !== "pending") - Number(b.status !== "pending"))
        .map((user) => (
          <li key={user.id} className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="font-semibold">{user.name || "Unnamed"}</p>
              <p className="truncate text-sm text-[var(--gig-muted)]">{user.email}</p>
              {(user.business_name || user.mobile || user.postcode) && (
                <p className="mt-1 text-xs text-[var(--gig-muted)]">
                  {[user.business_name, user.mobile, user.postcode].filter(Boolean).join(" · ")}
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className={`gig-chip ${user.status === "pending" ? "gig-chip-warn" : user.status === "approved" ? "gig-chip-ok" : "gig-chip-info"}`}>
                {user.status}
              </span>
              {user.status !== "approved" ? (
                <button
                  className="min-h-10 rounded-full bg-[var(--gig-teal)] px-3 py-1.5 font-semibold text-white"
                  onClick={async () => {
                    try {
                      await api.approveUser(token, user.id);
                      await onRefresh();
                    } catch (err) {
                      onError(err instanceof ApiError ? err.message : "Could not approve");
                    }
                  }}
                >
                  Approve
                </button>
              ) : null}
              {user.status !== "rejected" ? (
                <button
                  className="min-h-10 rounded-full border border-[var(--gig-border)] px-3 py-1.5"
                  onClick={async () => {
                    try {
                      await api.rejectUser(token, user.id);
                      await onRefresh();
                    } catch (err) {
                      onError(err instanceof ApiError ? err.message : "Could not reject");
                    }
                  }}
                >
                  {user.status === "approved" ? "Revoke" : "Reject"}
                </button>
              ) : null}
            </div>
          </li>
        ))}
    </ul>
  );
}

export function LegacyOrdersPanel({ orders }: { orders: Order[] }) {
  return (
    <ul className="gig-card divide-y divide-[var(--gig-border)] overflow-hidden">
      {orders.length === 0 ? <li className="px-4 py-6 text-sm text-[var(--gig-muted)]">No orders yet.</li> : null}
      {[...orders]
        .sort((a, b) => (b.created_at || "").localeCompare(a.created_at || ""))
        .map((order) => (
          <li key={order.id} className="px-4 py-4">
            <div className="flex items-baseline justify-between gap-4">
              <p className="text-2xl font-bold">{order.number}</p>
              <p className="font-semibold tabular-nums">{money(order.total)}</p>
            </div>
            <p className="mt-1 text-sm text-[var(--gig-muted)]">
              {order.name} · {order.email}
              {order.created_at
                ? ` · ${new Date(order.created_at).toLocaleDateString("en-GB")}`
                : ""}
            </p>
            <p className="mt-2 text-sm">{order.items.map((item) => `${item.name} × ${item.quantity}`).join(", ")}</p>
          </li>
        ))}
    </ul>
  );
}
