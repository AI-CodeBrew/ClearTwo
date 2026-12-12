"use client";

import type { ReactNode } from "react";

export function SectionHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0 max-w-2xl">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--gig-muted)]">{eyebrow}</p>
        <h2 className="mt-1 text-3xl font-bold tracking-tight text-[var(--gig-ink)]">{title}</h2>
        {description ? <p className="mt-2 text-sm leading-relaxed text-[var(--gig-muted)]">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}
