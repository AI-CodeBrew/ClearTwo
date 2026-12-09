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
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-5 sm:py-12">
        <h1 className="text-3xl font-black sm:text-5xl">Cart</h1>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-5 sm:py-12">
      <h1 className="text-3xl font-black sm:text-5xl">Cart</h1>
      {items.length === 0 ? (
        <div className="mt-8">
          <p className="text-muted">Your cart is empty.</p>
          <Link href="/#catalog" className="mt-4 inline-flex min-h-10 items-center text-sm text-pine">
            Browse the catalog
          </Link>
        </div>
      ) : (
        <div className="mt-8">
          <ul className="divide-y divide-line border-y border-line">
            {items.map((item) => (
              <li key={item.productId} className="flex gap-3 py-5 sm:gap-4">
                {item.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.image} alt="" className="h-20 w-16 shrink-0 object-cover sm:h-24 sm:w-20" />
                ) : (
                  <div className="flex h-20 w-16 shrink-0 items-end bg-pine p-2 text-[10px] uppercase leading-tight tracking-wide text-card sm:h-24 sm:w-20">
                    {item.name}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                    <h2 className="break-words text-lg font-black sm:text-2xl">{item.name}</h2>
                    <p className="shrink-0 font-semibold">{money(item.price * item.quantity)}</p>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                    <button
                      onClick={() => setQuantity(item.productId, item.quantity - 1)}
                      aria-label="Decrease quantity"
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line text-lg"
                    >
                      −
                    </button>
                    <span className="min-w-8 text-center font-semibold">{item.quantity}</span>
                    <button
                      onClick={() => setQuantity(item.productId, item.quantity + 1)}
                      aria-label="Increase quantity"
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line text-lg"
                    >
                      +
                    </button>
                    <button
                      className="ml-1 min-h-10 rounded-full px-3 py-2 text-muted hover:text-ink"
                      onClick={() => remove(item.productId)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex items-center justify-between gap-3">
            <p className="text-sm text-muted">Subtotal</p>
            <p className="text-2xl font-black sm:text-3xl">{money(total)}</p>
          </div>
          {ready && customer ? (
            <Link
              href="/checkout"
              className="mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-pine px-5 py-3 text-sm font-semibold text-card sm:w-auto"
            >
              Checkout
            </Link>
          ) : (
            <Link
              href="/account?next=/checkout"
              className="mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-pine px-5 py-3 text-sm font-semibold text-card sm:w-auto"
            >
              Sign in to buy
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
