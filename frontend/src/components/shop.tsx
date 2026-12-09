"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { ApiError, api, money } from "@/lib/api";
import { aisleSlug, orderCategories } from "@/lib/aisles";
import type { Product } from "@/lib/types";
import { CatalogRail } from "./catalog-rail";
import { ProductCard } from "./product-card";
import { ProductImage } from "./product-mark";
import { useAuth, useCart } from "./providers";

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

  useEffect(() => {
    function scrollToHash() {
      const hash = window.location.hash.replace(/^#/, "");
      if (!hash) return;
      const el = document.getElementById(hash);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    scrollToHash();
    window.addEventListener("hashchange", scrollToHash);
    return () => window.removeEventListener("hashchange", scrollToHash);
  }, [products]);

  const categories = useMemo(
    () => orderCategories(products.map((product) => product.category)),
    [products],
  );

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const product of products) {
      map.set(product.category, (map.get(product.category) || 0) + 1);
    }
    return map;
  }, [products]);

  const coverByCategory = useMemo(() => {
    const map = new Map<string, Product>();
    for (const product of products) {
      if (!map.has(product.category)) map.set(product.category, product);
    }
    return map;
  }, [products]);

  const needle = deferredQuery.trim().toLowerCase();
  const searching = needle.length > 0;

  const searchResults = useMemo(
    () => products.filter((product) => matchesQuery(product, needle)),
    [products, needle],
  );

  const sections = useMemo(() => {
    return categories
      .map((category) => ({
        category,
        products: products.filter((product) => product.category === category),
      }))
      .filter((section) => section.products.length > 0);
  }, [categories, products]);

  const featured = useMemo(() => {
    const marked = products.filter((product) => product.featured);
    if (marked.length >= 4) return marked.slice(0, 4);
    const taken = new Set(marked.map((product) => product.id));
    return [...marked, ...products.filter((product) => !taken.has(product.id))].slice(0, 4);
  }, [products]);

  const topSelling = useMemo(() => {
    const marked = products.filter((product) => product.featured);
    const rest = products.filter((product) => !product.featured);
    return [...marked, ...rest].slice(0, 12);
  }, [products]);

  function goToAisle(category: string) {
    setQuery("");
    const id = aisleSlug(category);
    window.history.replaceState(null, "", `#${id}`);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function goToCatalog() {
    setQuery("");
    window.history.replaceState(null, "", "#catalog");
    document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function onSearchChange(value: string) {
    setQuery(value);
    if (value.trim()) {
      requestAnimationFrame(() => {
        document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }

  function clearSearch() {
    setQuery("");
    searchRef.current?.focus();
  }

  return (
    <div>
      <section className="flex min-h-[calc(100svh-11rem)] flex-col justify-center bg-ink text-white sm:min-h-[calc(100svh-9rem)]">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-6 px-4 py-6 sm:px-5 lg:grid-cols-[0.9fr_1.1fr] lg:gap-8 lg:py-8">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-yellow">For all your catering needs</p>
            <h1 className="mt-3 max-w-xl font-black uppercase leading-[0.92] tracking-tight">
              <span className="block text-4xl text-white sm:text-5xl">Gig</span>
              <span className="block text-4xl text-pine sm:text-5xl">Food</span>
              <span className="block text-4xl text-white sm:text-5xl">Service</span>
            </h1>
            <p className="mt-3 max-w-md text-sm leading-6 text-white/80 sm:text-base sm:leading-7">
              Soft drinks, packaging, frozen food, and delivery. {products.length || 40} lines online — case prices shown.
            </p>
            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
              <button
                onClick={goToCatalog}
                className="inline-flex min-h-11 items-center justify-center rounded-full bg-yellow px-4 py-2.5 text-sm font-bold text-ink"
              >
                Shop catalogs
              </button>
              <Link
                href="/account"
                className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/40 px-4 py-2.5 text-sm font-semibold text-white"
              >
                Open a trade account
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
            {featured.map((product) => (
              <Link
                key={product.id}
                href={`/product/${product.id}`}
                className="group min-w-0 overflow-hidden rounded-xl bg-card text-foreground transition hover:-translate-y-0.5"
              >
                <div className="aspect-[4/3] bg-[#f7f4ee]">
                  {product.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-contain p-1.5 transition duration-300 group-hover:scale-[1.04] sm:p-2"
                    />
                  ) : (
                    <ProductImage product={product} className="h-full w-full" />
                  )}
                </div>
                <div className="border-t border-line px-2 py-1.5 sm:px-2.5 sm:py-2">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">{product.category}</p>
                  <p className="mt-0.5 line-clamp-2 text-sm font-bold leading-tight sm:line-clamp-1">{product.name}</p>
                  <div className="mt-0.5 flex min-w-0 items-baseline justify-between gap-1">
                    <p className="min-w-0 truncate text-[11px] text-muted">{product.pack}</p>
                    <p className="shrink-0 text-xs font-bold text-pine">{money(product.price)}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="sticky top-[7.25rem] z-10 border-b border-line bg-white/95 backdrop-blur sm:top-[8.25rem] md:top-[9.5rem]">
        <div className="mx-auto max-w-6xl px-4 py-3 sm:px-5">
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
                className="w-full rounded-full border border-line bg-background py-3 pl-10 pr-[5.5rem] text-sm outline-none focus:border-pine"
              />
            </label>
            {query ? (
              <button
                type="button"
                onClick={clearSearch}
                className="absolute right-2 top-1/2 inline-flex min-h-9 -translate-y-1/2 items-center rounded-full px-3 py-2 text-xs font-semibold text-pine"
              >
                Clear
              </button>
            ) : (
              <button
                type="submit"
                className="absolute right-2 top-1/2 inline-flex min-h-9 -translate-y-1/2 items-center rounded-full bg-pine px-3 py-2 text-xs font-semibold text-card"
              >
                Search
              </button>
            )}
          </form>
          {searching ? (
            <p className="mt-2 text-xs text-muted">
              {searchResults.length} result{searchResults.length === 1 ? "" : "s"} for “{query.trim()}”
            </p>
          ) : null}
        </div>
      </section>

      {error ? (
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-5">
          <p className="text-sm text-clay">{error}</p>
        </div>
      ) : null}

      {searching ? (
        <section className="border-b border-line" id="catalog">
          <div className="mx-auto max-w-6xl px-4 py-8 sm:px-5 sm:py-10">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-pine">Search</p>
                <h2 className="mt-2 break-words text-2xl font-black uppercase tracking-tight sm:text-3xl">
                  Results for “{query.trim()}”
                </h2>
                <p className="mt-2 text-sm text-muted">{searchResults.length} products · case price shown</p>
              </div>
              <button onClick={clearSearch} className="min-h-10 text-sm font-semibold text-pine">
                Clear search
              </button>
            </div>
            <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
              {searchResults.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  ready={ready}
                  customer={Boolean(customer)}
                  onBuy={buy}
                />
              ))}
            </div>
            {searchResults.length === 0 ? (
              <p className="mt-10 text-sm text-muted">No products match “{query.trim()}”.</p>
            ) : null}
          </div>
        </section>
      ) : (
        <>
          <section className="border-b border-line bg-[#fafafa]" id="catalog">
            <div className="mx-auto max-w-6xl px-4 py-8 sm:px-5 sm:py-10">
              <div className="text-center">
                <h2 className="text-2xl font-black tracking-tight text-ink sm:text-4xl">Category catalogs</h2>
                <p className="mt-2 text-sm text-muted">Swipe through aisles — jump into any catalog</p>
              </div>
              <CatalogRail className="mt-8">
                {categories.map((item) => {
                  const cover = coverByCategory.get(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => goToAisle(item)}
                      className="group w-[148px] shrink-0 snap-start overflow-hidden rounded-2xl border border-line bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:border-pine sm:w-[168px]"
                    >
                      <div className="aspect-[4/3] bg-[#f7f4ee]">
                        {cover ? <ProductImage product={cover} className="h-full w-full" /> : null}
                      </div>
                      <div className="border-t border-line px-3 py-3">
                        <p className="text-sm font-black uppercase leading-tight text-ink group-hover:text-pine">{item}</p>
                        <p className="mt-1 text-xs font-semibold text-muted">{counts.get(item) || 0} items</p>
                      </div>
                    </button>
                  );
                })}
              </CatalogRail>
            </div>
          </section>

          <section className="border-b border-line">
            <div className="mx-auto max-w-6xl px-4 py-8 sm:px-5 sm:py-10">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-2xl font-black tracking-tight text-ink sm:text-4xl">Top selling catalog</h2>
                  <p className="mt-2 text-sm text-muted">Featured trade lines kitchens reorder most</p>
                </div>
                <button
                  onClick={goToCatalog}
                  className="inline-flex min-h-10 items-center rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white"
                >
                  View more →
                </button>
              </div>
              <CatalogRail className="mt-8">
                {topSelling.map((product) => (
                  <CatalogProductTile key={product.id} product={product} badge="Top selling" />
                ))}
              </CatalogRail>
            </div>
          </section>

          <section className="border-b border-line bg-[#fafafa]" id="collections">
            <div className="mx-auto max-w-6xl px-4 py-8 sm:px-5 sm:py-10">
              <div className="text-center">
                <h2 className="text-2xl font-black tracking-tight text-ink sm:text-4xl">Collections</h2>
                <p className="mt-2 text-sm text-muted">Explore every aisle in the Gig Food Service catalog</p>
              </div>
              <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {categories.map((item) => {
                  const cover = coverByCategory.get(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => goToAisle(item)}
                      className="group min-w-0 overflow-hidden rounded-2xl border border-line bg-white text-left transition hover:border-pine"
                    >
                      <div className="aspect-[16/10] bg-[#f7f4ee]">
                        {cover ? <ProductImage product={cover} className="h-full w-full" /> : null}
                      </div>
                      <div className="flex flex-col gap-1 px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-black uppercase leading-tight text-ink">{item}</p>
                          <p className="mt-0.5 text-xs text-muted">{counts.get(item) || 0} items</p>
                        </div>
                        <span className="text-xs font-bold text-pine group-hover:underline">Explore</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {sections.map((section, index) => (
            <section
              key={section.category}
              id={aisleSlug(section.category)}
              className={`scroll-mt-52 border-b border-line sm:scroll-mt-48 md:scroll-mt-52 ${index % 2 === 1 ? "bg-[#fafafa]" : ""}`}
            >
              <div className="mx-auto max-w-6xl px-4 py-8 sm:px-5 sm:py-10">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="break-words text-2xl font-black tracking-tight text-ink sm:text-4xl">
                      {section.category} catalog
                    </h2>
                    <p className="mt-2 text-sm text-muted">
                      {section.products.length} items · case price shown
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => goToAisle(section.category)}
                    className="inline-flex min-h-10 items-center rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white"
                  >
                    View more →
                  </button>
                </div>
                <CatalogRail className="mt-8">
                  {section.products.map((product) => (
                    <CatalogProductTile key={product.id} product={product} badge={section.category} />
                  ))}
                </CatalogRail>
              </div>
            </section>
          ))}
        </>
      )}
    </div>
  );
}

function CatalogProductTile({ product, badge }: { product: Product; badge?: string }) {
  return (
    <Link
      href={`/product/${product.id}`}
      className="group w-[160px] shrink-0 snap-start overflow-hidden rounded-2xl border border-line bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-pine sm:w-[190px]"
    >
      <div className="relative aspect-square bg-[#f7f4ee]">
        {badge ? (
          <span className="absolute left-2 top-2 z-10 rounded-md bg-yellow px-2 py-0.5 text-[10px] font-black uppercase tracking-wide text-ink">
            {badge}
          </span>
        ) : null}
        <ProductImage product={product} className="h-full w-full" />
      </div>
      <div className="border-t border-line px-3 py-3 text-center">
        <p className="line-clamp-2 min-h-[2.5rem] text-sm font-bold leading-tight text-ink group-hover:text-pine">
          {product.name}
        </p>
        <p className="mt-2 text-xs text-muted">{product.pack || "Case"}</p>
        <p className="mt-1 text-base font-black text-pine">{money(product.price)}</p>
      </div>
    </Link>
  );
}
