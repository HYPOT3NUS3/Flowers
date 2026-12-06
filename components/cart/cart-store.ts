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
};

/** What the shop sells today, per product slug: the bag is checked against it on every visit. */
export type BagCatalogue = Record<string, Omit<CartItem, "quantity" | "slug">>;

/** What changed in a saved bag since the last visit, so the customer is told and not surprised. */
export type BagNotice = { removed: string[]; repriced: string[] };

/** Most of one arrangement a single order can hold (the same limit the server applies). */
export const MAX_QUANTITY = 20;

const clampQuantity = (quantity: number) => Math.min(MAX_QUANTITY, Math.max(1, Math.round(Number.isFinite(quantity) ? quantity : 1)));

/** One line per arrangement: older bags could hold the same one twice, with two delivery dates. */
export function mergeSavedItems(saved: CartItem[]) {
  const merged = new Map<string, CartItem>();
  for (const { slug, title, price, image, quantity } of saved) {
    const known = merged.get(slug);
    merged.set(slug, { id: slug, slug, title, price, image, quantity: clampQuantity((known?.quantity ?? 0) + quantity) });
  }
  return [...merged.values()];
}

/** What the browser kept, checked: a damaged bag must never stop the pages from opening. */
export function readSavedItems(saved: unknown) {
  const items: unknown = (saved as { items?: unknown } | null | undefined)?.items;
  if (!Array.isArray(items)) return [];
  return mergeSavedItems(
    items.filter((item): item is CartItem => typeof item?.slug === "string" && typeof item.title === "string" && Number.isFinite(item.price))
  );
}

/** The saved bag with today's names, photos and prices; arrangements no longer sold this way drop out. */
export function refreshItems(items: CartItem[], catalogue: BagCatalogue) {
  const notice: BagNotice = { removed: [], repriced: [] };
  const next = items.flatMap((item) => {
    const current = catalogue[item.slug];
    if (!current) {
      notice.removed.push(item.title);
      return [];
    }
    if (current.price !== item.price) notice.repriced.push(current.title);
    return [{ ...item, ...current }];
  });
  return { items: next, notice: notice.removed.length || notice.repriced.length ? notice : null };
}

type CartState = {
  items: CartItem[];
  notice: BagNotice | null;
  drawerOpen: boolean;
  addItem: (item: Omit<CartItem, "quantity"> & { quantity?: number }) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  /** Takes out the arrangements of a request that was sent; anything added since stays. */
  removeItems: (ids: string[]) => void;
  /** Puts back the arrangements of a sent request (the Undo on the last-step page). */
  restoreItems: (items: CartItem[]) => void;
  /** Brings a saved bag up to date with the shop. */
  syncCatalogue: (catalogue: BagCatalogue) => void;
  dismissNotice: () => void;
  openDrawer: () => void;
  closeDrawer: () => void;
};

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      notice: null,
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
      removeItem: (id) => set((state) => ({ notice: null, items: state.items.filter((item) => item.id !== id) })),
      updateQuantity: (id, quantity) =>
        set((state) => ({
          items: state.items.map((item) => (item.id === id ? { ...item, quantity: clampQuantity(quantity) } : item))
        })),
      removeItems: (ids) => set((state) => ({ notice: null, items: state.items.filter((item) => !ids.includes(item.id)) })),
      // The sent lines had left the bag, so anything in it now was added since: the two add up.
      restoreItems: (items) => set((state) => ({ items: mergeSavedItems([...items, ...state.items]) })),
      syncCatalogue: (catalogue) =>
        set((state) => {
          if (!state.items.length) return state;
          const { items, notice } = refreshItems(state.items, catalogue);
          return { items, notice: notice ?? state.notice };
        }),
      dismissNotice: () => set({ notice: null }),
      openDrawer: () => set({ drawerOpen: true }),
      closeDrawer: () => set({ drawerOpen: false })
    }),
    {
      name: "flowers-boutique-cart",
      // Version 2: the catalogue was replaced and product ids were reused, so older saved bags are dropped.
      // Version 4: the delivery date and time belong to the whole order and are asked for at checkout,
      // so each arrangement is one line and its old date is dropped.
      version: 4,
      migrate: (saved, version) => ({
        items: version >= 2 ? readSavedItems(saved) : []
      }),
      merge: (saved, current) => ({ ...current, items: readSavedItems(saved) }),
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
