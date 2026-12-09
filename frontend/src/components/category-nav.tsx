"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import { aisleOrder, aisleSlug, orderCategories } from "@/lib/aisles";

export function CategoryNav() {
  const [open, setOpen] = useState(false);
  const [categories, setCategories] = useState<string[]>(aisleOrder);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api
      .products()
      .then((products) => setCategories(orderCategories(products.map((product) => product.category))))
      .catch(() => setCategories(aisleOrder));
  }, []);

  useEffect(() => {
    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    const lock = window.matchMedia("(max-width: 639px)").matches;
    if (lock) document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-2 py-2 hover:text-pine sm:px-0"
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <span className="sm:hidden">Menu</span>
        <span className="hidden sm:inline">Categories</span>
        <span className={`text-[10px] transition ${open ? "rotate-180" : ""}`} aria-hidden>
          ▼
        </span>
      </button>
      {open ? (
        <>
          <div className="fixed inset-0 z-40 bg-ink/40 sm:hidden" aria-hidden onClick={() => setOpen(false)} />
          <div
            role="menu"
            className="fixed inset-x-3 top-[4.5rem] z-50 max-h-[min(70svh,28rem)] overflow-hidden rounded-2xl border border-line bg-white shadow-xl sm:absolute sm:inset-x-auto sm:left-0 sm:top-full sm:mt-2 sm:max-h-80 sm:w-56 sm:rounded-xl sm:shadow-lg"
          >
            <div className="border-b border-line bg-yellow px-3 py-2.5 text-[11px] font-black uppercase tracking-[0.14em] text-ink">
              Shop by aisle
            </div>
            <ul className="max-h-[min(60svh,24rem)] overflow-auto py-1 sm:max-h-72">
              <li>
                <Link
                  href="/#catalog"
                  role="menuitem"
                  className="block px-4 py-3 text-sm font-semibold hover:bg-yellow/40 sm:px-3 sm:py-2"
                  onClick={() => setOpen(false)}
                >
                  All categories
                </Link>
              </li>
              <li className="sm:hidden">
                <Link
                  href="/leaflet"
                  role="menuitem"
                  className="block px-4 py-3 text-sm font-semibold hover:bg-yellow/40"
                  onClick={() => setOpen(false)}
                >
                  Catalog leaflet
                </Link>
              </li>
              {categories.map((item) => (
                <li key={item}>
                  <Link
                    href={`/#${aisleSlug(item)}`}
                    role="menuitem"
                    className="block px-4 py-3 text-sm hover:bg-yellow/40 sm:px-3 sm:py-2"
                    onClick={() => setOpen(false)}
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </>
      ) : null}
    </div>
  );
}
