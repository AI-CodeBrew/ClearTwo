"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { money } from "@/lib/api";
import { aisleSlug } from "@/lib/aisles";
import { productFaqs, productReviews, productSpecs, productStory } from "@/lib/product-copy";
import type { Product } from "@/lib/types";
import { ProductCard } from "@/components/product-card";
import { ProductImage } from "@/components/product-mark";
import { useAuth, useCart } from "@/components/providers";

export function ProductDetail({ product, related }: { product: Product; related: Product[] }) {
  const router = useRouter();
  const { ready, customer } = useAuth();
  const { add } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const soldOut = product.stock < 1;
  const story = productStory(product);
  const faqs = productFaqs(product);
  const reviews = productReviews(product);
  const specs = productSpecs(product);
  const avgRating =
    Math.round((reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length) * 10) / 10;

  function requireCustomer() {
    if (!customer) {
      router.push(`/account?next=${encodeURIComponent(`/product/${product.id}`)}`);
      return false;
    }
    return true;
  }

  function buy(item: Product) {
    if (!customer) {
      router.push(`/account?next=${encodeURIComponent(`/product/${item.id}`)}`);
      return;
    }
    add(item);
  }

  return (
    <div>
      <div className="border-b border-line bg-card">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-2 gap-y-1 px-4 py-3 text-sm text-muted sm:px-5">
          <Link href="/" className="hover:text-pine">
            Home
          </Link>
          <span aria-hidden>›</span>
          <Link href={`/#${aisleSlug(product.category)}`} className="hover:text-pine">
            {product.category}
          </Link>
          <span aria-hidden>›</span>
          <span className="min-w-0 max-w-full truncate text-foreground sm:max-w-[28rem]">{product.name}</span>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:px-5 sm:py-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:py-14">
        <div>
          <div className="overflow-hidden rounded-2xl border border-line bg-[#f7f4ee] sm:rounded-3xl">
            <ProductImage product={product} className="aspect-square" />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {story.highlights.map((item) => (
              <div key={item} className="rounded-xl bg-yellow px-3 py-3 text-center text-xs font-bold uppercase tracking-wide text-ink">
                {item}
              </div>
            ))}
          </div>
        </div>

        <div className="min-w-0 lg:py-2">
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-pine">{product.category}</p>
            <p className="text-sm text-muted">
              <span className="font-bold text-ink">{avgRating}</span> · {reviews.length} trade reviews
            </p>
          </div>
          <h1 className="mt-3 break-words text-3xl font-black uppercase leading-[0.95] tracking-tight sm:text-4xl lg:text-5xl">
            {product.name}
          </h1>
          {product.pack ? <p className="mt-4 text-base text-muted">{product.pack}</p> : null}

          <div className="mt-6 rounded-2xl border border-line bg-card p-4 sm:p-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-3xl font-black text-pine">{money(product.price)}</p>
                <p className="mt-1 text-sm text-muted">case price{product.unit ? ` · ${product.unit}` : ""}</p>
              </div>
              <p className={`text-sm font-semibold ${soldOut ? "text-clay" : "text-ink"}`}>
                {soldOut ? "Sold out" : `${product.stock} cases in stock`}
              </p>
            </div>

            <p className="mt-4 leading-7 text-muted">{story.lead}</p>

            <div className="mt-5 flex items-center gap-3">
              <label className="text-sm font-semibold" htmlFor="qty">
                Cases
              </label>
              <input
                id="qty"
                type="number"
                min={1}
                max={Math.max(product.stock, 1)}
                value={quantity}
                disabled={soldOut}
                onChange={(event) => setQuantity(Number(event.target.value) || 1)}
                className="min-h-11 w-20 rounded-xl border border-line bg-background px-3 py-2 text-sm"
              />
            </div>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <button
                disabled={soldOut || !ready}
                className="inline-flex min-h-11 items-center justify-center rounded-full bg-pine px-5 py-3 text-sm font-bold text-white disabled:opacity-50"
                onClick={() => {
                  if (!requireCustomer()) return;
                  add(product, quantity);
                  setAdded(true);
                }}
              >
                {added ? "Added to basket" : ready && !customer ? "Sign in to buy" : "Add to basket"}
              </button>
              <button
                disabled={soldOut || !ready}
                className="inline-flex min-h-11 items-center justify-center rounded-full border border-pine px-5 py-3 text-sm font-bold text-pine disabled:opacity-50"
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

          <ul className="mt-6 space-y-2 text-sm text-muted">
            <li>Approved trade accounts only · case pricing shown</li>
            <li>Delivery on your Gig Food Service route</li>
            <li>
              Questions?{" "}
              <a href="mailto:enquires@gigltd.uk" className="font-semibold text-pine hover:underline">
                enquires@gigltd.uk
              </a>
            </li>
          </ul>
        </div>
      </div>

      <section className="border-t border-line bg-[#fafafa]">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:gap-10 sm:px-5 sm:py-12 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-pine">Product details</p>
            <h2 className="mt-2 text-2xl font-black uppercase tracking-tight sm:text-3xl">About this line</h2>
            <p className="mt-4 max-w-2xl text-base leading-8 text-muted">{story.body}</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {story.highlights.map((item) => (
                <div key={item} className="flex items-start gap-3 border-l-4 border-yellow bg-white px-4 py-3">
                  <span className="mt-0.5 text-pine" aria-hidden>
                    ●
                  </span>
                  <p className="text-sm font-semibold text-ink">{item}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-white p-5">
            <h3 className="text-lg font-black uppercase tracking-tight">Specifications</h3>
            <dl className="mt-4 divide-y divide-line">
              {specs.map((row) => (
                <div key={row.label} className="flex items-baseline justify-between gap-4 py-3 text-sm">
                  <dt className="text-muted">{row.label}</dt>
                  <dd className="text-right font-semibold text-ink">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:gap-10 sm:px-5 sm:py-12 lg:grid-cols-2">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-pine">FAQs</p>
            <h2 className="mt-2 break-words text-2xl font-black uppercase tracking-tight sm:text-3xl">
              Buying {product.name}
            </h2>
            <p className="mt-2 text-sm text-muted">Pack size, stock, and catering use for this SKU.</p>
            <div className="mt-6 space-y-2">
              {faqs.map((faq, index) => (
                <FaqItem
                  key={faq.q}
                  faq={faq}
                  open={openFaq === index}
                  onToggle={() => setOpenFaq(openFaq === index ? -1 : index)}
                />
              ))}
            </div>
          </div>

          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-pine">Trade feedback</p>
            <h2 className="mt-2 text-2xl font-black uppercase tracking-tight sm:text-3xl">What kitchens say</h2>
            <p className="mt-2 text-sm text-muted">
              {avgRating} average from {reviews.length} recent trade notes on this line.
            </p>
            <div className="mt-6 space-y-4">
              {reviews.map((review) => (
                <article key={`${review.name}-${review.date}`} className="rounded-2xl border border-line bg-card p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-bold text-ink">{review.name}</p>
                      <p className="text-xs text-muted">
                        {review.role} · {review.date}
                      </p>
                    </div>
                    <Stars rating={review.rating} />
                  </div>
                  <p className="mt-3 text-sm leading-6 text-muted">{review.body}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {related.length ? (
        <section className="border-t border-line bg-ink text-white">
          <div className="mx-auto max-w-6xl px-4 py-10 sm:px-5 sm:py-12">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-yellow">Same aisle</p>
                <h2 className="mt-2 break-words text-2xl font-black uppercase tracking-tight sm:text-3xl">
                  More in {product.category}
                </h2>
              </div>
              <Link
                href={`/#${aisleSlug(product.category)}`}
                className="inline-flex min-h-10 items-center text-sm font-semibold text-yellow hover:underline"
              >
                View full aisle
              </Link>
            </div>
            <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
              {related.map((item) => (
                <div key={item.id} className="min-w-0 text-foreground">
                  <ProductCard product={item} ready={ready} customer={Boolean(customer)} onBuy={buy} />
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}

function Stars({ rating }: { rating: number }) {
  return (
    <p className="text-sm font-bold tracking-widest text-pine" aria-label={`${rating} out of 5`}>
      {"★★★★★".slice(0, rating)}
      <span className="text-line">{"★★★★★".slice(rating)}</span>
    </p>
  );
}

function FaqItem({
  faq,
  open,
  onToggle,
}: {
  faq: { q: string; a: string };
  open: boolean;
  onToggle: () => void;
}) {
  const panelId = useId();
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-card">
      <button
        type="button"
        className="flex w-full items-center justify-between gap-4 px-4 py-4 text-left"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
      >
        <span className="text-sm font-bold text-ink">{faq.q}</span>
        <span className={`text-pine transition ${open ? "rotate-45" : ""}`} aria-hidden>
          +
        </span>
      </button>
      {open ? (
        <div id={panelId} className="border-t border-line px-4 py-4 text-sm leading-6 text-muted">
          {faq.a}
        </div>
      ) : null}
    </div>
  );
}
