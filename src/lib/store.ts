"use client";

import { useSyncExternalStore } from "react";
import { PRODUCTS, type Product } from "@/lib/products";
import { createSeed, STORE_VERSION } from "@/lib/seed";
import type { Store } from "@/lib/types";

/**
 * Prototype data lives in localStorage so the artisan and customer interfaces
 * share one "backend". Open them in two tabs and changes sync via the storage event.
 */
const KEY = "nakamura-store";
let state: Store | null = null;
const listeners = new Set<() => void>();

function load(): Store {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Store;
      if (parsed.version === STORE_VERSION) return parsed;
    }
  } catch {
    // ignore and reseed
  }
  return createSeed();
}

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY) return;
    state = load();
    emit();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot(): Store | null {
  if (typeof window === "undefined") return null;
  if (!state) state = load();
  return state;
}

/** Returns null during server render and hydration; render a placeholder in that case. */
export function useStore() {
  return useSyncExternalStore(subscribe, getSnapshot, () => null);
}

export function mutate(fn: (draft: Store) => void) {
  const current = getSnapshot();
  if (!current) return;
  const draft = structuredClone(current);
  fn(draft);
  state = draft;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(draft));
  } catch {
    // storage full or blocked; keep in memory
  }
  emit();
}

export function resetStore() {
  state = createSeed();
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
  emit();
}

export const uid = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 8)}`;

// ---------- selectors ----------

/** A catalogue product with the artisan's edits (price, stock, visibility) applied. */
export type LiveProduct = Product & { stock: number; visible: boolean };

export function liveProducts(s: Store): LiveProduct[] {
  return PRODUCTS.map((p) => {
    const edit = s.products[p.id];
    return { ...p, price: edit?.price ?? p.price, stock: edit?.stock ?? 0, visible: edit?.visible ?? true };
  });
}

export const liveProduct = (s: Store, id: string) => liveProducts(s).find((p) => p.id === id);
export const visibleProducts = (s: Store) => liveProducts(s).filter((p) => p.visible);

export const cartCount = (s: Store) => s.cart.reduce((n, item) => n + item.qty, 0);

export function cartLines(s: Store) {
  return s.cart
    .map((item) => {
      const product = liveProduct(s, item.productId);
      return product ? { ...item, product, subtotal: product.price * item.qty } : null;
    })
    .filter((line): line is NonNullable<typeof line> => Boolean(line));
}

export function addToCart(productId: string, qty = 1) {
  mutate((d) => {
    const line = d.cart.find((item) => item.productId === productId);
    if (line) line.qty += qty;
    else d.cart.push({ productId, qty });
  });
}

export const unreadForCustomer = (s: Store) => s.customs.filter((c) => c.mine).reduce((n, c) => n + (c.unreadForCustomer ?? 0), 0);
export const newForArtisan = (s: Store) =>
  s.customs.filter((c) => c.status === "new" || (c.unreadForArtisan ?? 0) > 0).length +
  s.orders.filter((o) => o.status === "new").length +
  s.inquiries.filter((i) => i.status === "new").length;
