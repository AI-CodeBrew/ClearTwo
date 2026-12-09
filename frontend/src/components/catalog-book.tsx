"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { money } from "@/lib/api";
import type { Product } from "@/lib/types";

function subscribeMobile(onChange: () => void) {
  const mq = window.matchMedia("(max-width: 767px)");
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

function getMobileSnapshot() {
  return window.matchMedia("(max-width: 767px)").matches;
}

function getServerMobileSnapshot() {
  return false;
}

type BookPage =
  | { kind: "cover" }
  | { kind: "inside-cover" }
  | { kind: "contents"; categories: { name: string; count: number; page: number }[] }
  | { kind: "featured"; products: Product[] }
  | { kind: "aisle"; category: string; products: Product[]; index: number; total: number }
  | { kind: "back" };

type Spread = {
  left: BookPage;
  right: BookPage;
  leftNumber: number;
  rightNumber: number;
};

const FLIP_MS = 900;

export function CatalogBook({
  products,
  categories,
}: {
  products: Product[];
  categories: string[];
}) {
  const pages = useMemo(() => buildPages(products, categories), [products, categories]);
  const spreads = useMemo(() => buildSpreads(pages), [pages]);
  const totalPages = pages.length;

  const mobile = useSyncExternalStore(subscribeMobile, getMobileSnapshot, getServerMobileSnapshot);
  const [index, setIndex] = useState(0);
  const [pageIndex, setPageIndex] = useState(0);
  const [anim, setAnim] = useState<"forward" | "back" | null>(null);
  const indexRef = useRef(0);
  const pageRef = useRef(0);
  const mobileRef = useRef(mobile);
  const busyRef = useRef(false);
  const touchX = useRef<number | null>(null);

  const current = spreads[index] ?? spreads[0];
  const nextSpread = spreads[Math.min(index + 1, spreads.length - 1)] ?? current;
  const prevSpread = spreads[Math.max(index - 1, 0)] ?? current;
  const mobilePage = pages[pageIndex] ?? pages[0];

  useEffect(() => {
    if (mobileRef.current && !mobile) {
      const spread = Math.min(Math.floor(pageRef.current / 2), spreads.length - 1);
      setIndex(spread);
      indexRef.current = spread;
    }
    if (!mobileRef.current && mobile) {
      const page = Math.min(indexRef.current * 2, pages.length - 1);
      setPageIndex(page);
      pageRef.current = page;
    }
    mobileRef.current = mobile;
  }, [mobile, spreads.length, pages.length]);

  useEffect(() => {
    indexRef.current = index;
  }, [index]);

  useEffect(() => {
    pageRef.current = pageIndex;
  }, [pageIndex]);

  function goSpread(next: number, direction: "forward" | "back") {
    if (next < 0 || next >= spreads.length || next === indexRef.current || busyRef.current) return;
    busyRef.current = true;
    setAnim(direction);
    window.setTimeout(() => {
      setIndex(next);
      indexRef.current = next;
      setAnim(null);
      busyRef.current = false;
    }, FLIP_MS);
  }

  function goPage(next: number, direction: "forward" | "back") {
    if (next < 0 || next >= pages.length || next === pageRef.current || busyRef.current) return;
    busyRef.current = true;
    setAnim(direction);
    setPageIndex(next);
    pageRef.current = next;
    window.setTimeout(() => {
      setAnim(null);
      busyRef.current = false;
    }, 320);
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (mobile) {
        if (event.key === "ArrowRight") goPage(pageRef.current + 1, "forward");
        if (event.key === "ArrowLeft") goPage(pageRef.current - 1, "back");
      } else {
        if (event.key === "ArrowRight") goSpread(indexRef.current + 1, "forward");
        if (event.key === "ArrowLeft") goSpread(indexRef.current - 1, "back");
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mobile, spreads.length, pages.length]);

  const label = mobile
    ? `Page ${pageIndex + 1} of ${totalPages}`
    : `Pages ${current.leftNumber}–${current.rightNumber} of ${totalPages}`;

  const atStart = mobile ? pageIndex === 0 : index === 0;
  const atEnd = mobile ? pageIndex === pages.length - 1 : index === spreads.length - 1;

  return (
    <div className="mx-auto w-full max-w-5xl px-3 pb-10 sm:px-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 print:hidden sm:gap-3">
        <p className="text-[11px] text-white/70 sm:text-xs">{label}</p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => (mobile ? goPage(pageIndex - 1, "back") : goSpread(index - 1, "back"))}
            disabled={atStart || Boolean(anim)}
            className="min-h-10 rounded-full border border-white/30 px-4 py-2 text-xs font-semibold text-white disabled:opacity-40 sm:min-h-0 sm:px-3 sm:py-1.5"
          >
            ‹ Prev
          </button>
          <button
            type="button"
            onClick={() => (mobile ? goPage(pageIndex + 1, "forward") : goSpread(index + 1, "forward"))}
            disabled={atEnd || Boolean(anim)}
            className="min-h-10 rounded-full bg-yellow px-4 py-2 text-xs font-bold text-ink disabled:opacity-40 sm:min-h-0 sm:px-3 sm:py-1.5"
          >
            Next ›
          </button>
        </div>
      </div>

      {/* Mobile: one page at a time */}
      <div className="print:hidden md:hidden">
        <div
          className="overflow-hidden rounded-xl border border-black/25 bg-white text-ink shadow-[0_16px_36px_rgba(0,0,0,0.4)]"
          onTouchStart={(event) => {
            touchX.current = event.changedTouches[0]?.clientX ?? null;
          }}
          onTouchEnd={(event) => {
            if (touchX.current == null) return;
            const dx = (event.changedTouches[0]?.clientX ?? touchX.current) - touchX.current;
            touchX.current = null;
            if (Math.abs(dx) < 48) return;
            if (dx < 0) goPage(pageIndex + 1, "forward");
            else goPage(pageIndex - 1, "back");
          }}
        >
          <div
            key={`${pageIndex}-${anim || "idle"}`}
            className={`min-h-[min(78svh,720px)] ${
              anim === "forward" ? "book-mobile-forward" : anim === "back" ? "book-mobile-back" : ""
            }`}
          >
            <BookSheet page={mobilePage} pageNumber={pageIndex + 1} total={totalPages} side="mobile" />
          </div>
        </div>
        <p className="mt-2 text-center text-[10px] text-white/50">Swipe left / right to turn pages</p>
      </div>

      {/* Desktop / tablet: open book spread */}
      <div className="book-stage hidden print:hidden md:block">
        <div className="book-shell relative mx-auto max-w-4xl">
          <div className="pointer-events-none absolute -inset-x-2 -bottom-3 top-3 rounded-xl bg-black/35 blur-md" />
          <div className="relative rounded-xl border border-black/30 bg-[#b9b1a4] p-1.5 shadow-[0_22px_50px_rgba(0,0,0,0.45)] sm:p-2">
            <div className="pointer-events-none absolute inset-y-3 left-1/2 z-50 w-[3px] -translate-x-1/2 bg-gradient-to-b from-black/10 via-black/35 to-black/10" />
            <div className="pointer-events-none absolute inset-y-0 left-1/2 z-40 w-10 -translate-x-1/2 bg-gradient-to-r from-black/20 via-transparent to-black/20" />

            <div className="book-page-hard relative grid grid-cols-2 overflow-visible rounded-lg bg-white">
              <div className="relative h-full overflow-hidden rounded-l-lg border-r border-black/5 bg-white">
                <BookSheet
                  page={anim === "back" ? prevSpread.left : current.left}
                  pageNumber={anim === "back" ? prevSpread.leftNumber : current.leftNumber}
                  total={totalPages}
                  side="left"
                />
              </div>
              <div className="relative h-full overflow-hidden rounded-r-lg bg-white">
                <BookSheet
                  page={anim === "forward" ? nextSpread.right : current.right}
                  pageNumber={anim === "forward" ? nextSpread.rightNumber : current.rightNumber}
                  total={totalPages}
                  side="right"
                />
              </div>

              {anim === "forward" ? (
                <div className="book-flipper is-right anim-forward">
                  <div className="book-flip-face">
                    <BookSheet page={current.right} pageNumber={current.rightNumber} total={totalPages} side="right" />
                  </div>
                  <div className="book-flip-face back">
                    <BookSheet page={nextSpread.left} pageNumber={nextSpread.leftNumber} total={totalPages} side="left" />
                  </div>
                </div>
              ) : null}

              {anim === "back" ? (
                <div className="book-flipper is-left anim-back">
                  <div className="book-flip-face">
                    <BookSheet page={current.left} pageNumber={current.leftNumber} total={totalPages} side="left" />
                  </div>
                  <div className="book-flip-face back">
                    <BookSheet page={prevSpread.right} pageNumber={prevSpread.rightNumber} total={totalPages} side="right" />
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 flex max-w-full flex-wrap justify-center gap-1.5 overflow-x-auto px-1 print:hidden">
        {(mobile ? pages : spreads).map((_, i) => (
          <button
            key={i}
            type="button"
            aria-label={mobile ? `Page ${i + 1}` : `Spread ${i + 1}`}
            onClick={() =>
              mobile
                ? goPage(i, i > pageIndex ? "forward" : "back")
                : goSpread(i, i > index ? "forward" : "back")
            }
            className={`h-2.5 shrink-0 rounded-full ${
              (mobile ? pageIndex : index) === i ? "w-6 bg-yellow" : "w-2.5 bg-white/35"
            }`}
          />
        ))}
      </div>

      <div className="hidden print:block">
        {pages.map((item, i) => (
          <div key={i} className="break-after-page">
            <BookSheet page={item} pageNumber={i + 1} total={totalPages} side={i % 2 === 0 ? "left" : "right"} />
          </div>
        ))}
      </div>
    </div>
  );
}

function buildSpreads(pages: BookPage[]): Spread[] {
  const spreads: Spread[] = [];
  for (let i = 0; i < pages.length; i += 2) {
    const left = pages[i];
    const right = pages[i + 1] ?? { kind: "back" as const };
    spreads.push({
      left,
      right,
      leftNumber: i + 1,
      rightNumber: Math.min(i + 2, pages.length + (pages.length % 2 ? 0 : 0)) || i + 2,
    });
  }
  // fix right numbers
  return spreads.map((spread, idx) => ({
    ...spread,
    leftNumber: idx * 2 + 1,
    rightNumber: idx * 2 + 2,
  }));
}

function buildPages(products: Product[], categories: string[]): BookPage[] {
  const featured = (() => {
    const marked = products.filter((product) => product.featured);
    if (marked.length >= 4) return marked.slice(0, 4);
    const taken = new Set(marked.map((product) => product.id));
    return [...marked, ...products.filter((product) => !taken.has(product.id))].slice(0, 4);
  })();

  const aislePages: BookPage[] = categories.map((category, index) => ({
    kind: "aisle",
    category,
    products: products.filter((product) => product.category === category).slice(0, 4),
    index: index + 1,
    total: categories.length,
  }));

  // cover | inside-cover, contents | featured, then aisle pairs, back padded
  // 1 cover, 2 inside, 3 contents, 4 featured, 5+ aisles
  const withPages = categories.map((name, index) => ({
    name,
    count: products.filter((product) => product.category === name).length,
    page: 5 + index,
  }));

  const list: BookPage[] = [
    { kind: "cover" },
    { kind: "inside-cover" },
    { kind: "contents", categories: withPages },
    { kind: "featured", products: featured },
    ...aislePages,
    { kind: "back" },
  ];

  if (list.length % 2 === 1) list.push({ kind: "inside-cover" });
  return list;
}

type SheetSide = "left" | "right" | "mobile";

function sheetPad(side: SheetSide, tight = false) {
  if (side === "mobile") {
    return tight ? "px-5 sm:px-6" : "px-4 sm:px-5";
  }
  // Extra gap away from the book spine in the center
  if (tight) {
    return side === "left" ? "pl-5 pr-12 sm:pl-6 sm:pr-14" : "pl-12 pr-5 sm:pl-14 sm:pr-6";
  }
  return side === "left" ? "pl-5 pr-9 sm:pl-6 sm:pr-11" : "pl-9 pr-5 sm:pl-11 sm:pr-6";
}

function sheetFrame(side: SheetSide) {
  return side === "mobile" ? "flex min-h-[min(78svh,720px)] flex-col" : "flex h-full flex-col";
}

function BookSheet({
  page,
  pageNumber,
  total,
  side,
}: {
  page: BookPage;
  pageNumber: number;
  total: number;
  side: SheetSide;
}) {
  if (page.kind === "cover") return <CoverPage pageNumber={pageNumber} total={total} side={side} />;
  if (page.kind === "inside-cover") return <InsideCoverPage pageNumber={pageNumber} total={total} side={side} />;
  if (page.kind === "contents") return <ContentsPage page={page} pageNumber={pageNumber} total={total} side={side} />;
  if (page.kind === "featured") {
    return <FeaturedPage products={page.products} pageNumber={pageNumber} total={total} side={side} />;
  }
  if (page.kind === "aisle") {
    return (
      <AislePage
        category={page.category}
        products={page.products}
        index={page.index}
        aisleTotal={page.total}
        pageNumber={pageNumber}
        total={total}
        side={side}
      />
    );
  }
  return <BackPage pageNumber={pageNumber} total={total} side={side} />;
}

function PageFooter({ pageNumber, total, label }: { pageNumber: number; total: number; label?: string }) {
  return (
    <div className="mt-auto flex items-center justify-between border-t border-line pt-1.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-muted">
      <span>{label || "Gig Food Service"}</span>
      <span>
        {pageNumber}/{total}
      </span>
    </div>
  );
}

function CoverPage({
  pageNumber,
  total,
  side,
}: {
  pageNumber: number;
  total: number;
  side: SheetSide;
}) {
  return (
    <div className={`${sheetFrame(side)} bg-ink text-white`}>
      <div className="h-1.5 shrink-0 bg-yellow" />
      <div className={`flex flex-1 flex-col justify-between py-5 sm:py-6 ${sheetPad(side, true)}`}>
        <div className={side === "mobile" ? "max-w-full" : "max-w-[85%]"}>
          <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-yellow">Trade price book</p>
          <h1 className="mt-3 font-black uppercase leading-[0.9] tracking-tight">
            <span className="block text-4xl sm:text-5xl">Gig</span>
            <span className="block text-4xl text-pine sm:text-5xl">Food</span>
            <span className="block text-4xl sm:text-5xl">Service</span>
          </h1>
          <p className="mt-3 text-xs leading-5 text-white/75 sm:text-sm sm:leading-6">
            Soft drinks, packaging, frozen food, and delivery. Case prices for trade accounts.
          </p>
        </div>
        <div className={side === "mobile" ? "max-w-full" : "max-w-[85%]"}>
          <div className="flex flex-wrap gap-1.5">
            {["Drinks", "Packaging", "Frozen", "Delivery"].map((item) => (
              <span key={item} className="rounded-full bg-yellow px-2 py-0.5 text-[9px] font-black uppercase text-ink">
                {item}
              </span>
            ))}
          </div>
          <div className="mt-4 flex justify-between gap-3 text-[9px] font-semibold uppercase tracking-[0.12em] text-white/45">
            <span>{side === "mobile" ? "Swipe or tap Next →" : "Turn the page →"}</span>
            <span>
              {pageNumber}/{total}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function InsideCoverPage({
  pageNumber,
  total,
  side,
}: {
  pageNumber: number;
  total: number;
  side: SheetSide;
}) {
  return (
    <div className={`${sheetFrame(side)} bg-[#f4f1ea] py-5 sm:py-6 ${sheetPad(side)}`}>
      <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-pine">Welcome</p>
      <h2 className="mt-2 text-xl font-black uppercase tracking-tight text-ink sm:text-2xl">How to use this book</h2>
      <ul className="mt-4 space-y-2 text-xs leading-5 text-muted sm:text-sm sm:leading-6">
        <li>• Flip with Next / Prev{side === "mobile" ? ", swipe, or" : " or"} ← → keys</li>
        <li>• {side === "mobile" ? "One catalog page at a time on phones" : "Each open spread shows two catalog pages"}</li>
        <li>• Prices are case prices for approved accounts</li>
        <li>• Browse by aisle after the contents page</li>
      </ul>
      <div className="mt-5 rounded-lg border border-line bg-white p-3">
        <p className="text-[10px] font-bold uppercase tracking-wide text-ink">Trade desk</p>
        <p className="mt-1 text-xs text-muted">enquires@gigltd.uk</p>
      </div>
      <PageFooter pageNumber={pageNumber} total={total} label="Inside cover" />
    </div>
  );
}

function ContentsPage({
  page,
  pageNumber,
  total,
  side,
}: {
  page: Extract<BookPage, { kind: "contents" }>;
  pageNumber: number;
  total: number;
  side: SheetSide;
}) {
  return (
    <div className={`${sheetFrame(side)} bg-white py-4 sm:py-5 ${sheetPad(side)}`}>
      <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-pine">Index</p>
      <h2 className="mt-1 text-xl font-black uppercase tracking-tight sm:text-2xl">Contents</h2>
      <p className="mt-1 text-[10px] text-muted">{page.categories.length} aisles in this price book</p>

      <div className="mt-3 flex-1 space-y-0 overflow-y-auto">
        <ContentsRow label="Featured lines" page={4} hint="Top sellers" />
        {page.categories.map((item) => (
          <ContentsRow key={item.name} label={item.name} page={item.page} hint={`${item.count} lines`} />
        ))}
        <ContentsRow label="Trade account" page={total} hint="Back cover" />
      </div>
      <PageFooter pageNumber={pageNumber} total={total} label="Contents" />
    </div>
  );
}

function ContentsRow({ label, page, hint }: { label: string; page: number; hint: string }) {
  return (
    <div className="flex items-center gap-2 border-b border-line/80 py-1.5">
      <p className="min-w-0 flex-1 truncate text-[11px] font-bold uppercase tracking-tight text-ink">{label}</p>
      <p className="hidden shrink-0 text-[9px] text-muted sm:block">{hint}</p>
      <p className="w-6 shrink-0 text-right text-[11px] font-black text-pine">{page}</p>
    </div>
  );
}

function FeaturedPage({
  products,
  pageNumber,
  total,
  side,
}: {
  products: Product[];
  pageNumber: number;
  total: number;
  side: SheetSide;
}) {
  return (
    <div className={`${sheetFrame(side)} py-4 sm:py-5 ${sheetPad(side)}`}>
      <div className="flex items-end justify-between gap-2">
        <div>
          <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-pine">Chapter 01</p>
          <h2 className="mt-0.5 text-xl font-black uppercase tracking-tight sm:text-2xl">Featured</h2>
        </div>
        <span className="rounded-full bg-yellow px-2 py-0.5 text-[9px] font-black uppercase text-ink">Case</span>
      </div>
      <div className="mt-3 grid flex-1 grid-cols-2 content-start gap-2 sm:gap-2.5">
        {products.map((product) => (
          <CatalogCard key={product.id} product={product} badge="Feat." />
        ))}
      </div>
      <PageFooter pageNumber={pageNumber} total={total} label="Featured" />
    </div>
  );
}

function AislePage({
  category,
  products,
  index,
  aisleTotal,
  pageNumber,
  total,
  side,
}: {
  category: string;
  products: Product[];
  index: number;
  aisleTotal: number;
  pageNumber: number;
  total: number;
  side: SheetSide;
}) {
  return (
    <div className={`${sheetFrame(side)} py-4 sm:py-5 ${sheetPad(side)}`}>
      <div className="border-b-2 border-yellow pb-2">
        <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-pine">
          Aisle {String(index).padStart(2, "0")}/{String(aisleTotal).padStart(2, "0")}
        </p>
        <h2 className="mt-0.5 text-xl font-black uppercase tracking-tight sm:text-2xl">{category}</h2>
        <p className="text-[10px] text-muted">{products.length} lines · case price</p>
      </div>
      <div className="mt-3 grid flex-1 grid-cols-2 content-start gap-2 sm:gap-2.5">
        {products.map((product) => (
          <CatalogCard key={product.id} product={product} />
        ))}
      </div>
      <PageFooter pageNumber={pageNumber} total={total} label={category} />
    </div>
  );
}

function BackPage({
  pageNumber,
  total,
  side,
}: {
  pageNumber: number;
  total: number;
  side: SheetSide;
}) {
  return (
    <div className={`${sheetFrame(side)} bg-pine text-white`}>
      <div className="h-1.5 shrink-0 bg-yellow" />
      <div className={`flex flex-1 flex-col justify-between py-5 sm:py-6 ${sheetPad(side, true)}`}>
        <div className={side === "mobile" ? "max-w-full" : "max-w-[85%]"}>
          <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-yellow">Back cover</p>
          <h2 className="mt-3 text-xl font-black uppercase leading-none tracking-tight sm:text-2xl">Open a trade account</h2>
          <p className="mt-3 text-xs leading-5 text-white/85 sm:text-sm sm:leading-6">
            Approved kitchens and takeaways can order case packs online.
          </p>
          <p className="mt-4 text-sm font-bold">enquires@gigltd.uk</p>
        </div>
        <div className={side === "mobile" ? "max-w-full" : "max-w-[85%]"}>
          <div className="flex flex-wrap gap-2 print:hidden">
            <Link href="/account" className="min-h-10 rounded-full bg-yellow px-4 py-2 text-xs font-bold text-ink sm:min-h-0 sm:px-3 sm:py-1.5">
              Sign in
            </Link>
            <Link href="/" className="min-h-10 rounded-full border border-white/40 px-4 py-2 text-xs font-semibold sm:min-h-0 sm:px-3 sm:py-1.5">
              Shop
            </Link>
          </div>
          <div className="mt-4 flex justify-between gap-3 text-[9px] font-semibold uppercase tracking-[0.12em] text-white/55">
            <span>Gig Food Service</span>
            <span>
              {pageNumber}/{total}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function CatalogCard({ product, badge }: { product: Product; badge?: string }) {
  return (
    <Link
      href={`/product/${product.id}`}
      className="group overflow-hidden rounded-md border border-line bg-white transition hover:border-pine"
    >
      <div className="relative aspect-[5/3] bg-[#f7f4ee] sm:aspect-[2/1]">
        {badge ? (
          <span className="absolute left-1 top-1 z-10 rounded bg-yellow px-1 py-0.5 text-[8px] font-black uppercase text-ink">
            {badge}
          </span>
        ) : null}
        {product.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.image} alt={product.name} className="h-full w-full object-contain p-1.5" />
        ) : null}
      </div>
      <div className="border-t border-line px-1.5 py-1.5">
        <p className="line-clamp-2 text-[10px] font-bold leading-tight group-hover:text-pine sm:line-clamp-1">{product.name}</p>
        <p className="mt-0.5 truncate text-[9px] text-muted">{product.pack || "Case"}</p>
        <p className="mt-0.5 text-[11px] font-black text-pine">{money(product.price)}</p>
      </div>
    </Link>
  );
}
