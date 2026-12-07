"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { DepartmentSlug } from "@/config/store";
import { deliveryFeeFor, tipCents, type TipChoice } from "@/lib/order";
import { track } from "@/lib/analytics";
import { store } from "@/config/store";

export type CartItem = {
  id: number;
  slug: string;
  name: string;
  price: number; // cents, display only — the server re-prices at checkout
  image: string | null;
  department: DepartmentSlug;
  qty: number;
};

type CartContextValue = {
  items: CartItem[];
  count: number;
  subtotal: number;
  ready: boolean;
  lastAdded: { name: string; at: number } | null;
  tip: TipChoice;
  tipAmount: number; // cents, on the current subtotal
  deliveryFee: number; // cents, 0 once free delivery is reached
  setTip: (tip: TipChoice) => void;
  dismissToast: () => void;
  add: (item: Omit<CartItem, "qty">, qty?: number) => void;
  setQty: (id: number, qty: number) => void;
  remove: (id: number) => void;
  clear: () => void;
};

const STORAGE_KEY = "cod_cart_v1";
const TIP_KEY = "cod_tip_v1";
// Owner decision: 15% tip pre-selected; customers can change it to none, 10%, 20% or a custom amount.
const DEFAULT_TIP: TipChoice = { kind: "percent", percent: 15 };
const MAX_QTY = 99;
const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const [tip, setTipState] = useState<TipChoice>(DEFAULT_TIP);
  const [lastAdded, setLastAdded] = useState<{ name: string; at: number } | null>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
      if (Array.isArray(saved) && saved.length) {
        setItems(saved);
        // Refresh saved display prices; drop items that can no longer be bought.
        fetch(`/api/prices?ids=${saved.map((i: CartItem) => i.id).join(",")}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((data: { prices: Record<number, number | null> } | null) => {
            if (!data) return;
            setItems((prev) =>
              prev.flatMap((i) => {
                const price = data.prices[i.id];
                if (price === null) return [];
                return [{ ...i, price: price ?? i.price }];
              }),
            );
          })
          .catch(() => {});
      }
      const savedTip = JSON.parse(localStorage.getItem(TIP_KEY) ?? "null");
      if (savedTip && typeof savedTip.kind === "string") setTipState(savedTip);
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {}
  }, [items, ready]);

  const add = useCallback((item: Omit<CartItem, "qty">, qty = 1) => {
    setLastAdded({ name: item.name, at: Date.now() });
    track.addToCart({ ...item, qty });
    setItems((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) => (i.id === item.id ? { ...i, qty: Math.min(MAX_QTY, i.qty + qty) } : i));
      }
      return [...prev, { ...item, qty: Math.min(MAX_QTY, qty) }];
    });
  }, []);

  const setQty = useCallback((id: number, qty: number) => {
    setItems((prev) => {
      const before = prev.find((i) => i.id === id);
      if (before && qty < before.qty) track.removeFromCart({ ...before, qty: before.qty - Math.max(0, qty) });
      return qty <= 0 ? prev.filter((i) => i.id !== id) : prev.map((i) => (i.id === id ? { ...i, qty: Math.min(MAX_QTY, qty) } : i));
    });
  }, []);

  const remove = useCallback(
    (id: number) =>
      setItems((prev) => {
        const before = prev.find((i) => i.id === id);
        if (before) track.removeFromCart(before);
        return prev.filter((i) => i.id !== id);
      }),
    [],
  );
  const clear = useCallback(() => setItems([]), []);
  const dismissToast = useCallback(() => setLastAdded(null), []);
  const setTip = useCallback((next: TipChoice) => {
    setTipState(next);
    try {
      localStorage.setItem(TIP_KEY, JSON.stringify(next));
    } catch {}
  }, []);

  const value = useMemo(() => {
    const subtotal = items.reduce((n, i) => n + i.qty * i.price, 0);
    return {
      items,
      ready,
      lastAdded,
      dismissToast,
      count: items.reduce((n, i) => n + i.qty, 0),
      subtotal,
      tip,
      tipAmount: tipCents(tip, subtotal),
      deliveryFee: deliveryFeeFor(subtotal, store),
      setTip,
      add,
      setQty,
      remove,
      clear,
    };
  }, [items, ready, lastAdded, dismissToast, tip, setTip, add, setQty, remove, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
