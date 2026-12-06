"use client";

import type { CartItem } from "@/components/cart/cart-store";

/**
 * The WhatsApp request just prepared at checkout, kept for this tab only so the last-step page can show
 * it. Once the customer says it was sent, the message (and the link made from it) is removed.
 */
export type LastRequest = { message: string; items: CartItem[]; sentAt: number };

export const LAST_REQUEST_KEY = "flowers-boutique-last-request";

export function saveLastRequest(request: LastRequest) {
  try {
    sessionStorage.setItem(LAST_REQUEST_KEY, JSON.stringify(request));
  } catch {
    // Private mode or storage full: the thank-you page then shows its general text.
  }
}

export function readLastRequest(): LastRequest | null {
  try {
    const value = JSON.parse(sessionStorage.getItem(LAST_REQUEST_KEY) ?? "null");
    if (!value || typeof value.message !== "string" || !Array.isArray(value.items)) return null;
    return value as LastRequest;
  } catch {
    return null;
  }
}

export function forgetLastRequest() {
  try {
    sessionStorage.removeItem(LAST_REQUEST_KEY);
  } catch {
    // Nothing was stored.
  }
}
