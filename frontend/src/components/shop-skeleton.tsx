export function ShopSkeleton() {
  return (
    <div>
      <section className="border-b border-line bg-card">
        <div className="mx-auto max-w-6xl px-5 py-3">
          <div className="h-11 animate-pulse rounded-full bg-line/70" />
        </div>
      </section>
      <section className="bg-pine text-card">
        <div className="mx-auto max-w-6xl px-5 py-12 md:py-16">
          <div className="h-10 w-48 animate-pulse rounded bg-card/20" />
          <div className="mt-6 h-6 w-80 max-w-full animate-pulse rounded bg-card/15" />
        </div>
      </section>
      <section className="border-b border-line">
        <div className="mx-auto max-w-6xl px-5 py-10">
          <div className="h-8 w-40 animate-pulse rounded bg-line/80" />
          <div className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
            {Array.from({ length: 12 }).map((_, index) => (
              <div key={index} className="h-16 animate-pulse rounded-xl bg-line/60" />
            ))}
          </div>
        </div>
      </section>
      <section>
        <div className="mx-auto max-w-6xl px-5 py-10">
          <div className="h-8 w-32 animate-pulse rounded bg-line/80" />
          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="overflow-hidden rounded-2xl border border-line bg-card">
                <div className="aspect-square animate-pulse bg-line/50" />
                <div className="space-y-2 p-3">
                  <div className="h-3 w-16 animate-pulse rounded bg-line/60" />
                  <div className="h-5 w-28 animate-pulse rounded bg-line/70" />
                  <div className="h-4 w-20 animate-pulse rounded bg-line/50" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
