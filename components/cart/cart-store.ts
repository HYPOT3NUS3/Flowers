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
  clearCart: () => void;
  /** Puts back a bag that was just emptied (the Undo on the thank-you page). */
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
      clearCart: () => set({ items: [] }),
      restoreItems: (items) => set({ items: items.map((item) => ({ ...item, quantity: clampQuantity(item.quantity) })) }),
      openDrawer: () => set({ drawerOpen: true }),
      closeDrawer: () => set({ drawerOpen: false })
    }),
    {
      name: "flowers-boutique-cart",
      // Version 2: the catalogue was replaced and product ids were reused, so older saved bags are dropped.
      version: 2,
      migrate: () => ({ items: [] }),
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
