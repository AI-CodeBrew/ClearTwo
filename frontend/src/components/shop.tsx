"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { ApiError, api, money } from "@/lib/api";
import type { Product } from "@/lib/types";
import { ProductImage, aisleTone } from "./product-mark";
import { useAuth, useCart } from "./providers";

const aisleOrder = [
  "Frozen",
  "Packaging",
  "Beverages",
  "Spices",
  "Rice",
  "Flour",
  "Oil & Ghee",
  "Sauces",
  "Chinese",
  "Tinned",
  "Dairy",
  "Appetizers",
];

function matchesQuery(product: Product, needle: string) {
  if (!needle) return true;
  const haystack = [product.name, product.category, product.pack || "", product.unit || "", product.description || ""]
    .join(" ")
    .toLowerCase();
  return needle
    .split(/\s+/)
    .filter(Boolean)
    .every((token) => haystack.includes(token));
}

export function Shop({
  initialProducts = [],
  initialError = "",
}: {
  initialProducts?: Product[];
  initialError?: string;
}) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [error, setError] = useState(initialError);
  const deferredQuery = useDeferredValue(query);
  const searchRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const { ready, customer } = useAuth();
  const { add } = useCart();

  function buy(product: Product) {
    if (!customer) {
      router.push(`/account?next=${encodeURIComponent(`/product/${product.id}`)}`);
      return;
    }
    add(product);
  }

  useEffect(() => {
    if (initialProducts.length) return;
    api.products().then(setProducts).catch((err: unknown) => {
      setError(err instanceof ApiError ? err.message : "Could not load the shop");
    });
  }, [initialProducts.length]);

  const categories = useMemo(() => {
    const present = new Set(products.map((product) => product.category));
    const ordered = aisleOrder.filter((item) => present.has(item));
    const extra = [...present].filter((item) => !aisleOrder.includes(item));
    return [...ordered, ...extra];
  }, [products]);

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const product of products) {
      map.set(product.category, (map.get(product.category) || 0) + 1);
    }
    return map;
  }, [products]);

  const needle = deferredQuery.trim().toLowerCase();
  const searching = needle.length > 0;

  const visible = useMemo(() => {
    return products.filter((product) => {
      const inCategory = searching || category === "All" || product.category === category;
      return inCategory && matchesQuery(product, needle);
    });
  }, [products, category, needle, searching]);

  const featured = products.filter((product) => product.featured).slice(0, 4);

  function choose(next: string) {
    setQuery("");
    setCategory(next);
    document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function onSearchChange(value: string) {
    setQuery(value);
    if (value.trim()) {
      setCategory("All");
      requestAnimationFrame(() => {
        document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }

  function clearSearch() {
    setQuery("");
    setCategory("All");
    searchRef.current?.focus();
  }

  return (
    <div>
      <section className="sticky top-[7.25rem] z-10 border-b border-line bg-card/95 backdrop-blur">
        <div className="mx-auto max-w-6xl px-5 py-3">
          <form
            className="relative"
            onSubmit={(event) => {
              event.preventDefault();
              document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
          >
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" aria-hidden>
              ⌕
            </span>
            <label className="block">
              <span className="sr-only">Search products</span>
              <input
                ref={searchRef}
                value={query}
                onChange={(event) => onSearchChange(event.target.value)}
                placeholder="Search rice, sauces, packaging…"
                autoComplete="off"
                className="w-full rounded-full border border-line bg-background py-3 pl-10 pr-24 text-sm outline-none focus:border-pine"
              />
            </label>
            {query ? (
              <button
                type="button"
                onClick={clearSearch}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full px-3 py-1 text-xs text-pine"
              >
                Clear
              </button>
            ) : (
              <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-pine px-3 py-1.5 text-xs text-card">
                Search
              </button>
            )}
          </form>
          {searching ? (
            <p className="mt-2 text-xs text-muted">
              {visible.length} result{visible.length === 1 ? "" : "s"} for “{query.trim()}”
            </p>
          ) : null}
        </div>
      </section>

      <section className="bg-pine text-card">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-12 lg:grid-cols-[0.95fr_1.05fr] lg:py-16">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-card/70">Trade wholesale</p>
            <h1 className="mt-4 max-w-xl font-serif text-5xl leading-[0.98] tracking-tight md:text-6xl">ClearTwo</h1>
            <p className="mt-5 max-w-md text-lg leading-8 text-card/80">
              {products.length || 40} kitchen lines online. Case prices shown. Sign in when you are ready to order.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button onClick={() => choose("All")} className="rounded-full bg-card px-5 py-3 text-sm text-pine">
                Shop all categories
              </button>
              <Link href="/account" className="rounded-full border border-card/40 px-5 py-3 text-sm text-card">
                Open a trade account
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {featured.map((product) => (
              <Link
                key={product.id}
                href={`/product/${product.id}`}
                className="group overflow-hidden rounded-2xl bg-card text-foreground transition hover:-translate-y-0.5"
              >
                <div className="aspect-[5/4] bg-[#f7f4ee]">
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-contain p-2 transition duration-300 group-hover:scale-[1.04] sm:p-3"
                    />
                  ) : (
                    <ProductImage product={product} className="h-full w-full" />
                  )}
                </div>
                <div className="border-t border-line px-3 py-2.5">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-muted">{product.category}</p>
                  <p className="mt-1 font-serif text-base leading-tight sm:text-lg">{product.name}</p>
                  <div className="mt-1 flex flex-wrap items-baseline justify-between gap-1">
                    <p className="text-xs text-muted">{product.pack}</p>
                    <p className="text-sm font-medium text-pine">{money(product.price)}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-line">
        <div className="mx-auto max-w-6xl px-5 py-10">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-serif text-3xl">Shop by aisle</h2>
              <p className="mt-2 text-sm text-muted">Every case price shown. No login needed to browse.</p>
            </div>
            <button onClick={() => choose("All")} className="text-sm text-pine">
              All categories
            </button>
          </div>
          <div className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
            {categories.map((item) => {
              const tone = aisleTone(item);
              const active = !searching && item === category;
              return (
                <button
                  key={item}
                  onClick={() => choose(item)}
                  className={`rounded-xl px-3 py-3 text-left transition ${active ? "ring-2 ring-pine" : ""}`}
                  style={{ background: tone.bg, color: tone.fg }}
                >
                  <p className="font-serif text-base leading-tight">{item}</p>
                  <p className="mt-1 text-xs opacity-70">{counts.get(item) || 0} lines</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section id="catalog">
        <div className="mx-auto max-w-6xl px-5 py-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Catalog</p>
              <h2 className="mt-2 font-serif text-3xl">
                {searching ? `Results for “${query.trim()}”` : category === "All" ? "All lines" : category}
              </h2>
              <p className="mt-2 text-sm text-muted">{visible.length} products · case price shown</p>
            </div>
            {category !== "All" || query ? (
              <button onClick={clearSearch} className="text-sm text-pine">
                Clear filters
              </button>
            ) : null}
          </div>
          {error ? <p className="mt-8 text-sm text-clay">{error}</p> : null}
          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {visible.map((product) => (
              <article key={product.id} className="flex flex-col overflow-hidden rounded-2xl border border-line bg-card">
                <Link href={`/product/${product.id}`} className="block">
                  <ProductImage product={product} className="aspect-square border-b border-line" />
                  <div className="p-3">
                    <p className="text-[11px] uppercase tracking-[0.16em] text-muted">{product.category}</p>
                    <h3 className="mt-1 font-serif text-xl leading-tight">{product.name}</h3>
                    {product.pack ? <p className="mt-1 text-sm text-muted">{product.pack}</p> : null}
                    <p className="mt-2 text-sm font-medium">{money(product.price)}</p>
                    {product.unit ? <p className="text-xs text-muted">{product.unit}</p> : null}
                  </div>
                </Link>
                <button
                  className="mt-auto border-t border-line px-3 py-2.5 text-left text-sm text-pine disabled:text-muted"
                  disabled={product.stock < 1 || !ready}
                  onClick={() => buy(product)}
                  suppressHydrationWarning
                >
                  {product.stock < 1 ? "Sold out" : !ready ? "Add to cart" : !customer ? "Sign in to buy" : "Add to cart"}
                </button>
              </article>
            ))}
          </div>
          {!error && visible.length === 0 ? (
            <div className="mt-10">
              <p className="text-sm text-muted">No products match “{query.trim() || category}”.</p>
              <button onClick={clearSearch} className="mt-3 text-sm text-pine">
                Clear search
              </button>
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}
