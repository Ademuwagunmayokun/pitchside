import type { CheckoutSelection, LocalOrderRecord } from "@/types/football";

const ORDERS_STORAGE_KEY = "pitchside_demo_orders_v1";
const CHECKOUT_STORAGE_KEY = "pitchside_pending_checkout_v1";

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

export function generateOrderReference(): string {
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  return `PS-${randomDigits}`;
}

export function getLocalOrders(): LocalOrderRecord[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as LocalOrderRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveLocalOrder(order: LocalOrderRecord): LocalOrderRecord[] {
  if (!isBrowser()) return [order];
  const existing = getLocalOrders().filter((o) => o.reference !== order.reference);
  const updated = [order, ...existing].slice(0, 25);
  try {
    window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors in demo mode
  }
  return updated;
}

export function clearLocalOrders(): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(ORDERS_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export function savePendingCheckout(selection: CheckoutSelection): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(CHECKOUT_STORAGE_KEY, JSON.stringify(selection));
  } catch {
    // Ignore
  }
}

export function getPendingCheckout(): CheckoutSelection | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(CHECKOUT_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as CheckoutSelection;
  } catch {
    return null;
  }
}

export function clearPendingCheckout(): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(CHECKOUT_STORAGE_KEY);
  } catch {
    // Ignore
  }
}
