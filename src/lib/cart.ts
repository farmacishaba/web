"use client";

import { useSyncExternalStore } from "react";
import type { ProductCardData } from "./types";

// Shporta e ruajtur në shfletues. Për klientët e loguar sinkronizohet me
// databazën nga <CartSync/>.

export type CartItem = Pick<
  ProductCardData,
  "id" | "slug" | "name" | "brandName" | "price" | "image"
> & { quantity: number; inStock?: boolean };

const KEY = "fs-shporta";
const EMPTY: CartItem[] = [];
const listeners = new Set<() => void>();
let cache: CartItem[] | null = null;
let drawerOpen = false;

function read(): CartItem[] {
  if (cache) return cache;
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    cache = Array.isArray(parsed) ? (parsed as CartItem[]) : [];
  } catch {
    cache = [];
  }
  return cache;
}

function emit() {
  listeners.forEach((listener) => listener());
}

export function setCart(items: CartItem[]) {
  cache = items;
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    // Pa hapësirë ose e bllokuar: shporta mbetet vetëm në memorie.
  }
  emit();
}

export const getCart = read;

export function subscribeCart(listener: () => void) {
  listeners.add(listener);
  const sync = (event: StorageEvent) => {
    if (event.key !== KEY) return;
    cache = null;
    listener();
  };
  window.addEventListener("storage", sync);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", sync);
  };
}

const clamp = (quantity: number) => Math.min(99, Math.max(1, Math.round(quantity)));

/** Shton produktin dhe hap panelin e shportës. */
export function addToCart(product: ProductCardData, quantity = 1) {
  const { id, slug, name, brandName, price, image } = product;
  const items = read();
  const current = items.find((item) => item.id === id);
  const next: CartItem = {
    id, slug, name, brandName, price, image,
    quantity: clamp((current?.quantity ?? 0) + quantity),
  };
  drawerOpen = true;
  setCart(
    current ? items.map((item) => (item.id === id ? next : item)) : [...items, next],
  );
}

export function setQuantity(id: string, quantity: number) {
  setCart(
    read().map((item) => (item.id === id ? { ...item, quantity: clamp(quantity) } : item)),
  );
}

export function removeFromCart(id: string) {
  setCart(read().filter((item) => item.id !== id));
}

export function closeCartDrawer() {
  drawerOpen = false;
  emit();
}

export function useCartDrawer() {
  return useSyncExternalStore(subscribeCart, () => drawerOpen, () => false);
}

export function useCart() {
  const items = useSyncExternalStore(subscribeCart, read, () => EMPTY);
  return {
    items,
    count: items.reduce((sum, item) => sum + item.quantity, 0),
    total: items.reduce((sum, item) => sum + item.quantity * item.price, 0),
  };
}

const noSubscribe = () => () => {};
/** `false` në server dhe gjatë hidratimit, që të mos shfaqet "shportë bosh" gabim. */
export function useHydrated() {
  return useSyncExternalStore(noSubscribe, () => true, () => false);
}
