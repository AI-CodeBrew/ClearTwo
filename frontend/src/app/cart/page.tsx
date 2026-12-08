"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { money } from "@/lib/api";
import { useAuth, useCart } from "@/components/providers";

export default function CartPage() {
  const { ready, customer } = useAuth();
  const { items, total, setQuantity, remove } = useCart();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-12">
        <h1 className="font-serif text-5xl">Cart</h1>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <h1 className="font-serif text-5xl">Cart</h1>
      {items.length === 0 ? (
        <div className="mt-8">
          <p className="text-muted">Your cart is empty.</p>
          <Link href="/#catalog" className="mt-4 inline-block text-sm text-pine">
            Browse the catalog
          </Link>
        </div>
      ) : (
        <div className="mt-8">
          <ul className="divide-y divide-line border-y border-line">
            {items.map((item) => (
              <li key={item.productId} className="flex gap-4 py-5">
                {item.image ? (
                  <img src={item.image} alt="" className="h-24 w-20 object-cover" />
                ) : (
                  <div className="flex h-24 w-20 items-end bg-pine p-2 text-[10px] uppercase leading-tight tracking-wide text-card">
                    {item.name}
                  </div>
                )}
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-4">
                    <h2 className="font-serif text-2xl">{item.name}</h2>
                    <p>{money(item.price * item.quantity)}</p>
                  </div>
                  <div className="mt-3 flex items-center gap-3 text-sm">
                    <button onClick={() => setQuantity(item.productId, item.quantity - 1)} aria-label="Decrease quantity">
                      −
                    </button>
                    <span>{item.quantity}</span>
                    <button onClick={() => setQuantity(item.productId, item.quantity + 1)} aria-label="Increase quantity">
                      +
                    </button>
                    <button className="ml-3 text-muted" onClick={() => remove(item.productId)}>
                      Remove
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex items-center justify-between">
            <p className="text-sm text-muted">Subtotal</p>
            <p className="font-serif text-3xl">{money(total)}</p>
          </div>
          {ready && customer ? (
            <Link href="/checkout" className="mt-6 inline-flex bg-pine px-5 py-3 text-sm text-card">
              Checkout
            </Link>
          ) : (
            <Link href="/account?next=/checkout" className="mt-6 inline-flex bg-pine px-5 py-3 text-sm text-card">
              Sign in to buy
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
