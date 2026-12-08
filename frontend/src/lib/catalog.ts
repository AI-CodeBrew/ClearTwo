import type { Product } from "./types";

const API = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export async function loadProducts(): Promise<Product[]> {
  const response = await fetch(`${API}/products`);
  if (!response.ok) {
    throw new Error("Could not load the shop");
  }
  return response.json() as Promise<Product[]>;
}

export async function loadProduct(id: string): Promise<Product | null> {
  const response = await fetch(`${API}/products/${id}`);
  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error("Could not load the product");
  }
  return response.json() as Promise<Product>;
}
