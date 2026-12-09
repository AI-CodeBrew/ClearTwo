"use client";

import Link from "next/link";

export function LeafletActions() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-3 px-3 py-3 print:hidden sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-5 sm:py-4">
      <Link href="/" className="text-sm font-semibold text-white/80 hover:text-white">
        ← Back to shop
      </Link>
      <div className="flex flex-wrap gap-2">
        <a
          href="/gig-food-service-catalog.pdf"
          className="inline-flex min-h-10 flex-1 items-center justify-center rounded-full border border-white/30 px-4 py-2 text-center text-xs font-semibold hover:bg-white/10 sm:min-h-0 sm:flex-none sm:text-sm"
        >
          Download PDF
        </a>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex min-h-10 flex-1 items-center justify-center rounded-full bg-yellow px-4 py-2 text-xs font-bold text-ink sm:min-h-0 sm:flex-none sm:text-sm"
        >
          Print book
        </button>
      </div>
    </div>
  );
}
