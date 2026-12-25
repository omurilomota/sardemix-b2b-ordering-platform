"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { OrderItem } from "@/lib/order";
import { variantKey } from "@/lib/order";

interface OrderCtx {
  ready: boolean;
  items: OrderItem[];
  count: number;
  addItem: (item: OrderItem) => void;
  removeItem: (key: string) => void;
  updateQty: (key: string, qty: number) => void;
  clear: () => void;
  favorites: number[];
  toggleFavorite: (productId: number) => void;
  isFavorite: (productId: number) => boolean;
}

const Ctx = createContext<OrderCtx | null>(null);

export function OrderProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<OrderItem[]>([]);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("sardemix_order");
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hidratação única a partir do localStorage
      if (raw) setItems(JSON.parse(raw));
      const fav = localStorage.getItem("sardemix_favorites");
      if (fav) setFavorites(JSON.parse(fav));
    } catch { /* ignore */ }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem("sardemix_order", JSON.stringify(items));
  }, [items, hydrated]);

  useEffect(() => {
    if (hydrated) localStorage.setItem("sardemix_favorites", JSON.stringify(favorites));
  }, [favorites, hydrated]);

  const addItem = useCallback((item: OrderItem) => {
    setItems((prev) => {
      const key = variantKey(item.productId, item.variantId);
      const existing = prev.find((i) => variantKey(i.productId, i.variantId) === key);
      if (existing) {
        return prev.map((i) =>
          variantKey(i.productId, i.variantId) === key ? { ...i, qty: i.qty + item.qty } : i,
        );
      }
      return [...prev, item];
    });
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((i) => variantKey(i.productId, i.variantId) !== key));
  }, []);

  const updateQty = useCallback((key: string, qty: number) => {
    setItems((prev) =>
      prev.map((i) => (variantKey(i.productId, i.variantId) === key ? { ...i, qty } : i)),
    );
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const toggleFavorite = useCallback((productId: number) => {
    setFavorites((prev) => (prev.includes(productId) ? prev.filter((f) => f !== productId) : [...prev, productId]));
  }, []);

  const isFavorite = useCallback((productId: number) => favorites.includes(productId), [favorites]);

  const value = useMemo<OrderCtx>(() => ({
    ready: hydrated,
    items,
    count: items.reduce((s, i) => s + i.qty, 0),
    addItem, removeItem, updateQty, clear, favorites, toggleFavorite, isFavorite,
  }), [hydrated, items, addItem, removeItem, updateQty, clear, favorites, toggleFavorite, isFavorite]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useOrder(): OrderCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useOrder deve ser usado dentro de OrderProvider");
  return ctx;
}
