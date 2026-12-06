"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = {
  id: string;
  slug: string;
  title: string;
  price: number;
  image: string;
  quantity: number;
  deliveryDate?: string;
  deliveryTimeSlot?: string;
};

/** Most of one arrangement a single order can hold (the same limit the server applies). */
export const MAX_QUANTITY = 20;

const clampQuantity = (quantity: number) => Math.min(MAX_QUANTITY, Math.max(1, Math.round(Number.isFinite(quantity) ? quantity : 1)));

type CartState = {
  items: CartItem[];
  drawerOpen: boolean;
  addItem: (item: Omit<CartItem, "quantity"> & { quantity?: number }) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  /** Takes out the arrangements of a request that was sent; anything added since stays. */
  removeItems: (ids: string[]) => void;
  /** Puts back the arrangements of a sent request (the Undo on the last-step page). */
  restoreItems: (items: CartItem[]) => void;
  openDrawer: () => void;
  closeDrawer: () => void;
};

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      drawerOpen: false,
      addItem: (item) =>
        set((state) => {
          const existing = state.items.find((cartItem) => cartItem.id === item.id);
          if (existing) {
            return {
              drawerOpen: true,
              items: state.items.map((cartItem) =>
                cartItem.id === item.id
                  ? { ...cartItem, quantity: clampQuantity(cartItem.quantity + (item.quantity ?? 1)) }
                  : cartItem
              )
            };
          }
          return {
            drawerOpen: true,
            items: [...state.items, { ...item, quantity: clampQuantity(item.quantity ?? 1) }]
          };
        }),
      removeItem: (id) => set((state) => ({ items: state.items.filter((item) => item.id !== id) })),
      updateQuantity: (id, quantity) =>
        set((state) => ({
          items: state.items.map((item) => (item.id === id ? { ...item, quantity: clampQuantity(quantity) } : item))
        })),
      removeItems: (ids) => set((state) => ({ items: state.items.filter((item) => !ids.includes(item.id)) })),
      restoreItems: (items) =>
        set((state) => ({
          items: [
            ...items.map((item) => ({ ...item, quantity: clampQuantity(item.quantity) })),
            ...state.items.filter((current) => !items.some((item) => item.id === current.id))
          ]
        })),
      openDrawer: () => set({ drawerOpen: true }),
      closeDrawer: () => set({ drawerOpen: false })
    }),
    {
      name: "flowers-boutique-cart",
      // Version 2: the catalogue was replaced and product ids were reused, so older saved bags are dropped.
      // Version 3: times are saved as ids. Older bags held translated text, or a time nobody had picked
      // (10:00-12:00 was preselected), so their time is cleared and asked for again at checkout.
      version: 3,
      migrate: (saved, version) => ({
        items: version === 2 ? ((saved as { items?: CartItem[] } | null)?.items ?? []).map((item) => ({ ...item, deliveryTimeSlot: "" })) : []
      }),
      // Only the items are remembered. The drawer must never reopen by itself on the next page.
      partialize: (state) => ({ items: state.items })
    }
  )
);

export function useCartTotals() {
  const items = useCart((state) => state.items);
  const count = items.reduce((total, item) => total + item.quantity, 0);
  const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);
  return { count, subtotal };
}
