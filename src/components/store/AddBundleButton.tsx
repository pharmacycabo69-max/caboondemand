"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart, type CartItem } from "./CartProvider";
import { ArrowRightIcon, PlusIcon } from "./Icons";

/** Adds every item of a curated bundle to the cart in one tap, then offers the cart. */
export function AddBundleButton({ items, label }: { items: Omit<CartItem, "qty">[]; label: string }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);

  if (added) {
    return (
      <Link
        href="/cart"
        className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brand-navy font-semibold text-white transition hover:bg-brand-navy/90"
      >
        Added · View cart <ArrowRightIcon className="h-4 w-4" />
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        items.forEach((i) => add(i));
        setAdded(true);
      }}
      className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gold-dark font-semibold text-white transition hover:bg-[#7a5d33] active:scale-[0.98]"
    >
      <PlusIcon className="h-4 w-4" /> {label}
    </button>
  );
}
