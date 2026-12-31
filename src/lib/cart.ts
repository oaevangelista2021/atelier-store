// The cart lives in this browser. It stores only slugs and quantities: names,
// prices and stock are always read from the database.

import { useSyncExternalStore } from "react";
import { MAX_CART_LINES } from "@/lib/cart-limit";

export type CartLine = { slug: string; quantity: number };

const KEY = "atelier-cart";
const EMPTY: CartLine[] = [];
const listeners = new Set<() => void>();

function readRaw() {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

function parse(raw: string | null): CartLine[] {
  try {
    const value: unknown = JSON.parse(raw ?? "[]");
    if (!Array.isArray(value)) return EMPTY;
    return value
      .filter(
        (line): line is CartLine =>
          typeof line?.slug === "string" &&
          Number.isInteger(line.quantity) &&
          line.quantity > 0,
      )
      .slice(0, MAX_CART_LINES);
  } catch {
    return EMPTY;
  }
}

// useSyncExternalStore needs the same array back until the stored text changes.
let cachedRaw: string | null = null;
let cachedLines = EMPTY;

export function getCartLines() {
  const raw = readRaw();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedLines = parse(raw);
  }
  return cachedLines;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Keeps other tabs in step.
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/** `null` until the browser's cart has been read. */
export function useCart() {
  return useSyncExternalStore(subscribe, getCartLines, () => null);
}

/** Sets a line's quantity, adding or removing it. False if it can't be saved. */
export function setCartQuantity(slug: string, quantity: number) {
  const lines = getCartLines();
  const next =
    quantity <= 0
      ? lines.filter((line) => line.slug !== slug)
      : lines.some((line) => line.slug === slug)
        ? lines.map((line) => (line.slug === slug ? { slug, quantity } : line))
        : [...lines, { slug, quantity }];
  if (next.length > MAX_CART_LINES) return false;

  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    return false;
  }
  listeners.forEach((listener) => listener());
  return true;
}
