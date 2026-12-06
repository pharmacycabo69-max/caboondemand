"use client";

import { useState } from "react";
import { useCart, type CartItem } from "./CartProvider";

type Props = { item: Omit<CartItem, "qty">; size?: "sm" | "lg" };

export function AddToCartButton({ item, size = "sm" }: Props) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        add(item);
        setAdded(true);
        setTimeout(() => setAdded(false), 1200);
      }}
      className={`w-full rounded-lg bg-brand-green font-semibold text-white transition-colors hover:bg-[#187058] ${
        size === "lg" ? "px-6 py-3.5 text-base" : "px-3 py-2 text-sm"
      }`}
    >
      {added ? "Added ✓" : "Add to cart"}
    </button>
  );
}
