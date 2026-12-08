import { Suspense } from "react";
import { Shop } from "@/components/shop";
import { ShopSkeleton } from "@/components/shop-skeleton";
import { loadProducts } from "@/lib/catalog";
import type { Product } from "@/lib/types";

export default function Home() {
  return (
    <Suspense fallback={<ShopSkeleton />}>
      <ShopLoader />
    </Suspense>
  );
}

async function ShopLoader() {
  let products: Product[] = [];
  let error = "";
  try {
    products = await loadProducts();
  } catch {
    error = "Could not load the shop";
  }
  return <Shop initialProducts={products} initialError={error} />;
}
