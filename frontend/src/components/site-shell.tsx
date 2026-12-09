"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { aisleSlug, orderCategories } from "@/lib/aisles";
import { BrandLink } from "./brand";
import { CategoryNav } from "./category-nav";
import { useCart, useAuth } from "./providers";

export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin") || pathname.startsWith("/leaflet")) return children;

  return (
    <div className="flex min-h-full flex-col">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

function accountLabel(customer: ReturnType<typeof useAuth>["customer"], mounted: boolean) {
  if (!mounted) return "Account";
  if (!customer) return "Sign in";
  const user = customer.user;
  const first =
    user.first_name?.trim() ||
    user.business_name?.trim() ||
    user.name?.trim()?.split(/\s+/)[0] ||
    "Account";
  return first;
}

function Header() {
  const pathname = usePathname();
  const { count } = useCart();
  const { customer } = useAuth();
  const [mounted, setMounted] = useState(false);
  const [categories, setCategories] = useState<string[]>([]);
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (pathname !== "/") return;
    api
      .products()
      .then((products) => setCategories(orderCategories(products.map((product) => product.category))))
      .catch(() => setCategories([]));
  }, [pathname]);
  const shownCount = mounted ? count : 0;
  const label = accountLabel(customer, mounted);
  const signedIn = mounted && Boolean(customer);

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-white/95 pt-[env(safe-area-inset-top)] backdrop-blur">
      <div className="bg-pine text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.14em] sm:gap-4 sm:px-5 sm:text-[11px] sm:tracking-[0.16em]">
          <p className="min-w-0 truncate">Soft drinks · Packaging · Frozen · Delivery</p>
          <Link href="/account" className="hidden max-w-[9rem] truncate sm:inline" suppressHydrationWarning>
            {signedIn ? `Hi, ${label}` : "Customer sign in"}
          </Link>
        </div>
      </div>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:gap-6 sm:px-5 sm:py-4">
        <BrandLink />
        <nav className="flex shrink-0 items-center gap-1 text-sm font-semibold sm:gap-4">
          <CategoryNav />
          <Link href="/#catalog" className="hidden hover:text-pine md:inline">
            Catalog
          </Link>
          <Link href="/leaflet" className="hidden hover:text-pine md:inline">
            Leaflet
          </Link>
          <Link
            href="/account"
            className="inline-flex min-h-10 items-center px-1.5 hover:text-pine sm:px-0"
            suppressHydrationWarning
          >
            {signedIn ? "Account" : "Sign in"}
          </Link>
          <Link
            href="/cart"
            className="inline-flex min-h-10 items-center rounded-full bg-yellow px-3 py-2 text-ink hover:brightness-95 sm:bg-transparent sm:px-0 sm:py-0 sm:text-inherit sm:hover:text-pine sm:hover:brightness-100"
            suppressHydrationWarning
          >
            <span className="sm:hidden">Basket{shownCount > 0 ? ` (${shownCount})` : ""}</span>
            <span className="hidden sm:inline">Basket{shownCount > 0 ? ` ${shownCount}` : ""}</span>
          </Link>
        </nav>
      </div>
      {pathname === "/" && categories.length ? (
        <div className="border-t border-line bg-yellow">
          <div className="mx-auto flex max-w-6xl gap-1.5 overflow-x-auto overscroll-x-contain px-3 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:px-5">
            <Link
              href="/#catalog"
              className="inline-flex min-h-10 shrink-0 items-center rounded-full bg-ink px-4 py-2 text-xs font-bold uppercase tracking-wide text-white"
            >
              All
            </Link>
            {categories.map((item) => (
              <Link
                key={item}
                href={`/#${aisleSlug(item)}`}
                className="inline-flex min-h-10 shrink-0 items-center rounded-full bg-white/80 px-4 py-2 text-xs font-bold uppercase tracking-wide text-ink hover:bg-white"
              >
                {item}
              </Link>
            ))}
          </div>
        </div>
      ) : (
        <div className="h-1.5 bg-yellow" />
      )}
    </header>
  );
}

function Footer() {
  const { customer } = useAuth();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const signedIn = mounted && Boolean(customer);

  return (
    <footer className="bg-pine text-white pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <p className="leading-6">Gig Food Service — for all your catering needs. Approved trade accounts only.</p>
        <div className="flex flex-wrap gap-x-4 gap-y-2">
          <a href="mailto:enquires@gigltd.uk" className="min-h-10 inline-flex items-center hover:underline">
            enquires@gigltd.uk
          </a>
          <Link href="/leaflet" className="min-h-10 inline-flex items-center hover:underline">
            Leaflet
          </Link>
          <Link href="/account" className="min-h-10 inline-flex items-center hover:underline" suppressHydrationWarning>
            {signedIn ? "My account" : "Customer sign in"}
          </Link>
        </div>
      </div>
    </footer>
  );
}
