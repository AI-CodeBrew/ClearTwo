"use client";

import Link from "next/link";
import { money } from "@/lib/api";
import type { Product } from "@/lib/types";
import { ProductImage } from "./product-mark";

export function ProductCard({
  product,
  ready,
  customer,
  onBuy,
}: {
  product: Product;
  ready: boolean;
  customer: boolean;
  onBuy: (product: Product) => void;
}) {
  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-card">
      <Link href={`/product/${product.id}`} className="block min-w-0">
        <ProductImage product={product} className="aspect-square border-b border-line" />
        <div className="p-2.5 sm:p-3">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted sm:text-[11px]">{product.category}</p>
          <h3 className="mt-1 break-words text-base font-bold leading-tight sm:text-lg">{product.name}</h3>
          {product.pack ? <p className="mt-1 truncate text-xs text-muted sm:text-sm">{product.pack}</p> : null}
          <p className="mt-2 text-sm font-bold text-pine">{money(product.price)}</p>
          {product.unit ? <p className="text-xs text-muted">{product.unit}</p> : null}
        </div>
      </Link>
      <button
        className="mt-auto min-h-11 border-t border-line px-3 py-3 text-left text-sm font-semibold text-pine disabled:text-muted"
        disabled={product.stock < 1 || !ready}
        onClick={() => onBuy(product)}
        suppressHydrationWarning
      >
        {product.stock < 1 ? "Sold out" : !ready ? "Add to cart" : !customer ? "Sign in to buy" : "Add to cart"}
      </button>
    </article>
  );
}
