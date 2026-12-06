"use client";

import type { CartItem } from "@/components/cart/cart-store";

/** The WhatsApp request just sent from the checkout, kept for this tab only so the thank-you page can show it. */
export type LastRequest = { message: string; url: string; items: CartItem[]; sentAt: number };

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
    if (!value || typeof value.message !== "string" || typeof value.url !== "string" || !Array.isArray(value.items)) return null;
    // Only our own WhatsApp link is ever offered again.
    if (!value.url.startsWith("https://wa.me/")) return null;
    return value as LastRequest;
  } catch {
    return null;
  }
}
