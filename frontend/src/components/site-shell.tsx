"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart, useAuth } from "./providers";

export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return children;

  return (
    <div className="flex min-h-full flex-col">
      <Header />
      <main className="flex-1">{children}</main>
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>ClearTwo wholesale. An approved trade account is required to order.</p>
          <Link href="/account" className="hover:text-foreground">
            Customer sign in
          </Link>
        </div>
      </footer>
    </div>
  );
}

function Header() {
  const { count } = useCart();
  const { customer } = useAuth();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const shownCount = mounted ? count : 0;
  const accountLabel = mounted && customer ? customer.user.name.split(" ")[0] : "Sign in";

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-background/95 backdrop-blur">
      <div className="bg-pine text-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-2 text-[11px] uppercase tracking-[0.16em]">
          <p>Trade wholesale</p>
          <Link href="/account">Customer sign in</Link>
        </div>
      </div>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-5 py-4">
        <Link href="/" className="leading-none">
          <span className="block font-serif text-2xl tracking-tight">ClearTwo</span>
          <span className="mt-1 block text-[11px] uppercase tracking-[0.18em] text-muted">Wholesale food</span>
        </Link>
        <nav className="flex items-center gap-5 text-sm">
          <Link href="/#catalog" className="hover:text-pine">
            Shop
          </Link>
          <Link href="/account" className="hover:text-pine" suppressHydrationWarning>
            {accountLabel}
          </Link>
          <Link href="/cart" className="hover:text-pine" suppressHydrationWarning>
            Basket{shownCount > 0 ? ` ${shownCount}` : ""}
          </Link>
        </nav>
      </div>
    </header>
  );
}
