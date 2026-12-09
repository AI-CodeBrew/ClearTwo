import type { Metadata } from "next";
import { orderCategories } from "@/lib/aisles";
import { loadProducts } from "@/lib/catalog";
import { CatalogBook } from "@/components/catalog-book";
import { LeafletActions } from "@/components/leaflet-actions";

export const metadata: Metadata = {
  title: "Gig Food Service Catalog Book",
  description: "Multi-page trade price book — aisle-by-aisle catering catalog with case prices.",
};

export default async function LeafletPage() {
  const products = await loadProducts();
  const categories = orderCategories(products.map((product) => product.category));

  return (
    <div className="min-h-screen bg-[#1a1a1a] text-white print:bg-white print:text-black">
      <LeafletActions />
      <div className="mx-auto max-w-5xl px-3 pb-2 print:hidden sm:px-5">
        <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-yellow">Store catalog book</p>
        <h1 className="mt-1 text-xl font-black uppercase tracking-tight sm:text-2xl">Gig Food Service price book</h1>
      </div>
      <CatalogBook products={products} categories={categories} />
    </div>
  );
}
