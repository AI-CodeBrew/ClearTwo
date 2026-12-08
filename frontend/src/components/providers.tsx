"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { CartItem, CustomerSession, Product } from "@/lib/types";

const CUSTOMER_KEY = "cleartwo_customer";
const ADMIN_KEY = "cleartwo_admin";
const CART_KEY = "cleartwo_cart";

type AuthValue = {
  ready: boolean;
  customer: CustomerSession | null;
  setCustomer: (session: CustomerSession | null) => void;
  adminToken: string | null;
  setAdminToken: (token: string | null) => void;
};

type CartValue = {
  items: CartItem[];
  count: number;
  total: number;
  add: (product: Product, quantity?: number) => void;
  setQuantity: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
};

const AuthContext = createContext<AuthValue | null>(null);
const CartContext = createContext<CartValue | null>(null);

function readJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [customer, setCustomerState] = useState<CustomerSession | null>(null);
  const [adminToken, setAdminTokenState] = useState<string | null>(null);
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setCustomerState(readJson<CustomerSession>(CUSTOMER_KEY));
    setAdminTokenState(localStorage.getItem(ADMIN_KEY));
    setItems(readJson<CartItem[]>(CART_KEY) || []);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items, ready]);

  const auth = useMemo<AuthValue>(
    () => ({
      ready,
      customer,
      setCustomer: (session) => {
        setCustomerState(session);
        if (session) localStorage.setItem(CUSTOMER_KEY, JSON.stringify(session));
        else localStorage.removeItem(CUSTOMER_KEY);
      },
      adminToken,
      setAdminToken: (token) => {
        setAdminTokenState(token);
        if (token) localStorage.setItem(ADMIN_KEY, token);
        else localStorage.removeItem(ADMIN_KEY);
      },
    }),
    [adminToken, customer, ready],
  );

  const cart = useMemo<CartValue>(() => {
    const add = (product: Product, quantity = 1) => {
      setItems((current) => {
        const existing = current.find((item) => item.productId === product.id);
        const nextQuantity = Math.min((existing?.quantity || 0) + quantity, Math.max(product.stock, 1));
        if (product.stock < 1) return current;
        if (existing) {
          return current.map((item) =>
            item.productId === product.id ? { ...item, quantity: nextQuantity, price: product.price } : item,
          );
        }
        return [
          ...current,
          {
            productId: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            quantity: Math.min(quantity, product.stock),
          },
        ];
      });
    };
    return {
      items,
      count: items.reduce((sum, item) => sum + item.quantity, 0),
      total: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
      add,
      setQuantity: (productId, quantity) => {
        setItems((current) =>
          quantity < 1
            ? current.filter((item) => item.productId !== productId)
            : current.map((item) => (item.productId === productId ? { ...item, quantity } : item)),
        );
      },
      remove: (productId) => setItems((current) => current.filter((item) => item.productId !== productId)),
      clear: () => setItems([]),
    };
  }, [items]);

  return (
    <AuthContext.Provider value={auth}>
      <CartContext.Provider value={cart}>{children}</CartContext.Provider>
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside Providers");
  return value;
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used inside Providers");
  return value;
}
