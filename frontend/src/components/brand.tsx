import Link from "next/link";

export function BrandWordmark({
  className = "",
  size = "md",
}: {
  className?: string;
  size?: "sm" | "md" | "lg" | "hero";
}) {
  const sizes = {
    sm: "text-lg",
    md: "text-xl sm:text-2xl",
    lg: "text-4xl",
    hero: "text-5xl md:text-6xl",
  };
  return (
    <span className={`font-black uppercase leading-none tracking-tight ${sizes[size]} ${className}`}>
      <span className="text-ink">Gig </span>
      <span className="text-pine">Food </span>
      <span className="text-ink">Service</span>
    </span>
  );
}

export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-pine text-[10px] font-black uppercase leading-none text-white sm:h-11 sm:w-11 ${className}`}
      aria-hidden
    >
      GFS
    </span>
  );
}

export function BrandLink({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  return (
    <Link href="/" className="inline-flex min-w-0 items-center gap-2 leading-none sm:gap-3">
      <BrandMark />
      <span className="min-w-0">
        <span className="hidden sm:inline">
          <BrandWordmark size={size} />
        </span>
        <span className="block text-sm font-black uppercase tracking-tight text-ink sm:hidden">
          Gig <span className="text-pine">Food</span>
        </span>
        <span className="mt-0.5 hidden text-[10px] font-bold uppercase tracking-[0.18em] text-muted sm:block">
          For all your catering needs
        </span>
      </span>
    </Link>
  );
}
