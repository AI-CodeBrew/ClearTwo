export function ShopSkeleton() {
  return (
    <div>
      <section className="flex min-h-[calc(100svh-8.5rem)] flex-col justify-center bg-ink text-white">
        <div className="mx-auto grid w-full max-w-6xl gap-6 px-5 py-6 lg:grid-cols-2 lg:py-8">
          <div>
            <div className="h-8 w-40 animate-pulse rounded bg-yellow/40" />
            <div className="mt-4 h-24 w-56 animate-pulse rounded bg-white/15" />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="overflow-hidden rounded-xl bg-card">
                <div className="aspect-[4/3] animate-pulse bg-line/50" />
                <div className="h-12 border-t border-line" />
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="border-b border-line bg-card">
        <div className="mx-auto max-w-6xl px-5 py-3">
          <div className="h-11 animate-pulse rounded-full bg-line/70" />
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
