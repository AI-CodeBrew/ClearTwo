"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AuthPanel } from "@/components/auth-panel";
import { useAuth, useCart } from "@/components/providers";
import { ApiError, api, money } from "@/lib/api";
import type { Order } from "@/lib/types";

export default function CheckoutPage() {
  const { customer, setCustomer } = useAuth();
  const { items, total, clear } = useCart();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  async function placeOrder() {
    if (!customer) return;
    setBusy(true);
    setError("");
    try {
      const placed = await api.placeOrder(
        customer.token,
        items.map((item) => ({ product_id: item.productId, quantity: item.quantity })),
      );
      setOrder(placed);
      clear();
    } catch (err) {
      if (err instanceof ApiError && (err.code === "pending" || err.code === "rejected" || err.status === 401)) {
        setCustomer(null);
      }
      setError(err instanceof ApiError ? err.message : "Could not place the order");
    } finally {
      setBusy(false);
    }
  }

  if (!mounted) {
    return (
      <div className="mx-auto max-w-6xl px-5 py-12">
        <h1 className="font-serif text-5xl">Checkout</h1>
      </div>
    );
  }

  if (order) {
    return (
      <div className="mx-auto max-w-xl px-5 py-16">
        <p className="text-[11px] uppercase tracking-[0.18em] text-pine">Order placed</p>
        <h1 className="mt-3 font-serif text-5xl">{order.number}</h1>
        <p className="mt-4 leading-7 text-muted">
          Thanks, {order.name}. Your total is {money(order.total)}.
        </p>
        <Link href="/" className="mt-8 inline-block text-sm text-pine">
          Back to the shop
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-12 px-5 py-12 lg:grid-cols-[0.8fr_1.2fr]">
      <section>
        <h1 className="font-serif text-5xl">Checkout</h1>
        {items.length === 0 ? (
          <p className="mt-6 text-muted">
            Your cart is empty. <Link href="/#catalog" className="text-pine">Add something first.</Link>
          </p>
        ) : (
          <ul className="mt-8 divide-y divide-line border-y border-line">
            {items.map((item) => (
              <li key={item.productId} className="flex justify-between gap-4 py-3 text-sm">
                <span>
                  {item.name} × {item.quantity}
                </span>
                <span>{money(item.price * item.quantity)}</span>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-4 font-serif text-3xl">{money(total)}</p>
      </section>
      <section>
        {items.length === 0 ? null : customer ? (
          <div className="border border-line bg-card p-6">
            <h2 className="font-serif text-3xl">Place order</h2>
            <p className="mt-3 text-sm leading-6 text-muted">
              Signed in as {customer.user.name} ({customer.user.email}).
            </p>
            {error ? <p className="mt-4 text-sm text-clay">{error}</p> : null}
            <button
              onClick={placeOrder}
              disabled={busy}
              className="mt-6 bg-pine px-5 py-3 text-sm text-card disabled:opacity-60"
            >
              {busy ? "Placing order" : "Place order"}
            </button>
          </div>
        ) : (
          <div>
            <p className="mb-6 max-w-[440px] text-sm leading-6 text-muted">
              Sign in to buy. New accounts stay closed until an admin approves them.
            </p>
            <AuthPanel />
          </div>
        )}
      </section>
    </div>
  );
}
