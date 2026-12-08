import Link from "next/link";
import { Suspense } from "react";
import { ProductDetail } from "@/components/product-detail";
import { loadProduct, loadProducts } from "@/lib/catalog";

export default function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-10 md:grid-cols-2 md:py-14">
          <div className="aspect-square animate-pulse rounded-3xl bg-line/60" />
          <div className="space-y-4 md:py-4">
            <div className="h-4 w-24 animate-pulse rounded bg-line/60" />
            <div className="h-12 w-64 max-w-full animate-pulse rounded bg-line/70" />
            <div className="h-4 w-40 animate-pulse rounded bg-line/50" />
            <div className="h-24 w-full animate-pulse rounded bg-line/40" />
          </div>
        </div>
      }
    >
      <ProductLoader params={params} />
    </Suspense>
  );
}

async function ProductLoader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await loadProduct(id);
  if (!product) {
    return (
      <div className="mx-auto max-w-6xl px-5 py-16">
        <p className="text-clay">Product not found</p>
        <Link href="/" className="mt-4 inline-block text-sm text-pine">
          Back to the shop
        </Link>
      </div>
    );
  }

  const all = await loadProducts();
  const related = all.filter((item) => item.category === product.category && item.id !== product.id).slice(0, 4);
  return <ProductDetail product={product} related={related} />;
}
