import type { Customer, Order, Product } from "./types";

const API = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

type Detail = { message?: string; code?: string };

async function request<T>(path: string, options: RequestInit = {}, token?: string | null): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body) headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);

  let response: Response;
  try {
    response = await fetch(`${API}${path}`, { ...options, headers, cache: "no-store" });
  } catch {
    throw new ApiError("The store API is not running. From the backend folder, run python script.py", 0);
  }

  const data = (await response.json().catch(() => ({}))) as { detail?: string | Detail };
  if (!response.ok) {
    const detail = data.detail;
    const message = typeof detail === "string" ? detail : detail?.message || "Something went wrong";
    const code = typeof detail === "object" ? detail?.code : undefined;
    throw new ApiError(message, response.status, code);
  }
  return data as T;
}

export const api = {
  products: () => request<Product[]>("/products"),
  product: (id: string) => request<Product>(`/products/${id}`),
  signup: (body: {
    name: string;
    email: string;
    password: string;
    first_name?: string;
    last_name?: string;
    business_name?: string;
    business_type?: string;
    mobile?: string;
    postcode?: string;
    vat_number?: string;
  }) => request<{ message: string; user: Customer }>("/auth/signup", { method: "POST", body: JSON.stringify(body) }),
  login: (body: { email: string; password: string }) =>
    request<{ token: string; user: Customer }>("/auth/login", { method: "POST", body: JSON.stringify(body) }),
  me: (token: string) => request<Customer>("/auth/me", {}, token),
  placeOrder: (token: string, items: { product_id: string; quantity: number }[]) =>
    request<Order>("/orders", { method: "POST", body: JSON.stringify({ items }) }, token),
  adminLogin: (email: string, password: string) =>
    request<{ token: string }>("/admin/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  adminUsers: (token: string) => request<Customer[]>("/admin/users", {}, token),
  approveUser: (token: string, id: string) =>
    request<Customer>(`/admin/users/${id}/approve`, { method: "POST" }, token),
  rejectUser: (token: string, id: string) =>
    request<Customer>(`/admin/users/${id}/reject`, { method: "POST" }, token),
  adminProducts: (token: string) => request<Product[]>("/admin/products", {}, token),
  createProduct: (token: string, body: Partial<Product>) =>
    request<Product>("/admin/products", { method: "POST", body: JSON.stringify(body) }, token),
  updateProduct: (token: string, id: string, body: Partial<Product>) =>
    request<Product>(`/admin/products/${id}`, { method: "PUT", body: JSON.stringify(body) }, token),
  deleteProduct: (token: string, id: string) =>
    request<{ ok: boolean }>(`/admin/products/${id}`, { method: "DELETE" }, token),
  adminOrders: (token: string) => request<Order[]>("/admin/orders", {}, token),
};

export function money(value: number) {
  return new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(value);
}
