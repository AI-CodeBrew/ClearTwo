"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { money } from "@/lib/api";
import type { Product } from "@/lib/types";
import { ProductImage } from "@/components/product-mark";
import { useAuth, useCart } from "@/components/providers";

export function ProductDetail({ product, related }: { product: Product; related: Product[] }) {
  const router = useRouter();
  const { ready, customer } = useAuth();
  const { add } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const soldOut = product.stock < 1;

  function requireCustomer() {
    if (!customer) {
      router.push(`/account?next=${encodeURIComponent(`/product/${product.id}`)}`);
      return false;
    }
    return true;
  }

  return (
    <div>
      <div className="border-b border-line bg-card">
        <div className="mx-auto max-w-6xl px-5 py-3 text-sm text-muted">
          <Link href="/" className="hover:text-pine">
            Home
          </Link>
          <span className="mx-2">›</span>
          <Link href="/#catalog" className="hover:text-pine">
            Shop
          </Link>
          <span className="mx-2">›</span>
          <span className="text-muted">{product.category}</span>
          <span className="mx-2">›</span>
          <span className="text-foreground">{product.name}</span>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-10 md:grid-cols-[1.05fr_0.95fr] md:py-14">
        <ProductImage product={product} className="aspect-square rounded-3xl border border-line" />
        <div className="md:py-4">
          <p className="text-[11px] uppercase tracking-[0.18em] text-muted">{product.category}</p>
          <h1 className="mt-3 font-serif text-5xl leading-none">{product.name}</h1>
          {product.pack ? <p className="mt-4 text-base text-muted">{product.pack}</p> : null}
          <div className="mt-5 flex flex-wrap items-end gap-3">
            <p className="text-2xl font-medium">{money(product.price)}</p>
            <p className="text-sm text-muted">case price</p>
          </div>
          {product.unit ? <p className="mt-1 text-sm text-muted">{product.unit}</p> : null}
          <p className="mt-6 max-w-md leading-7 text-muted">{product.description}</p>
          <p className="mt-4 text-sm">{soldOut ? "Sold out" : `${product.stock} cases in stock`}</p>
          <div className="mt-6 flex items-center gap-3">
            <label className="text-sm" htmlFor="qty">
              Quantity
            </label>
            <input
              id="qty"
              type="number"
              min={1}
              max={Math.max(product.stock, 1)}
              value={quantity}
              disabled={soldOut}
              onChange={(event) => setQuantity(Number(event.target.value) || 1)}
              className="w-20 rounded-xl border border-line bg-card px-3 py-2 text-sm"
            />
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              disabled={soldOut || !ready}
              className="rounded-full bg-pine px-5 py-3 text-sm text-card disabled:opacity-50"
              onClick={() => {
                if (!requireCustomer()) return;
                add(product, quantity);
                setAdded(true);
              }}
            >
              {added ? "Added" : ready && !customer ? "Sign in to buy" : "Add to cart"}
            </button>
            <button
              disabled={soldOut || !ready}
              className="rounded-full border border-pine px-5 py-3 text-sm text-pine disabled:opacity-50"
              onClick={() => {
                if (!requireCustomer()) return;
                add(product, quantity);
                router.push("/checkout");
              }}
            >
              {ready && !customer ? "Sign in to buy" : "Buy now"}
            </button>
          </div>
        </div>
      </div>

      {related.length ? (
        <section className="border-t border-line">
          <div className="mx-auto max-w-6xl px-5 py-10">
            <h2 className="font-serif text-3xl">More in {product.category}</h2>
            <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
              {related.map((item) => (
                <Link key={item.id} href={`/product/${item.id}`} className="overflow-hidden rounded-2xl border border-line bg-card">
                  <ProductImage product={item} className="aspect-square border-b border-line" />
                  <div className="p-3">
                    <p className="font-serif text-lg leading-tight">{item.name}</p>
                    <p className="mt-1 text-sm text-muted">{item.pack}</p>
                    <p className="mt-2 text-sm">{money(item.price)}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
