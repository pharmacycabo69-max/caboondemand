"use client";

import { useCart, type CartItem } from "./CartProvider";
import { MinusIcon, PlusIcon } from "./Icons";

type Props = { item: Omit<CartItem, "qty">; size?: "sm" | "lg" };

/** "Add" button that turns into a quantity stepper once the item is in the cart. */
export function AddToCartButton({ item, size = "sm" }: Props) {
  const { items, add, setQty, ready } = useCart();
  const qty = ready ? (items.find((i) => i.id === item.id)?.qty ?? 0) : 0;
  const lg = size === "lg";

  if (qty > 0) {
    return (
      <div
        className={`flex w-full items-center justify-between rounded-full bg-brand-navy text-white ${lg ? "h-14 px-2 text-base" : "h-10 px-1 text-sm"}`}
      >
        <button type="button" onClick={() => setQty(item.id, qty - 1)} aria-label={`Remove one ${item.name}`} className={`flex items-center justify-center rounded-full hover:bg-white/15 ${lg ? "h-10 w-10" : "h-8 w-8"}`}>
          <MinusIcon className="h-4 w-4" />
        </button>
        <span className="font-semibold" aria-live="polite">{qty} in cart</span>
        <button type="button" onClick={() => add(item)} aria-label={`Add one more ${item.name}`} className={`flex items-center justify-center rounded-full hover:bg-white/15 ${lg ? "h-10 w-10" : "h-8 w-8"}`}>
          <PlusIcon className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => add(item)}
      className={`flex w-full items-center justify-center gap-1.5 rounded-full font-semibold transition active:scale-[0.98] ${
        lg
          ? "h-14 bg-brand-navy text-base text-white hover:bg-brand-navy/90"
          : "h-10 border border-brand-navy/15 bg-white text-sm text-brand-navy hover:border-brand-navy hover:bg-brand-navy hover:text-white"
      }`}
    >
      <PlusIcon className="h-4 w-4" />
      {lg ? "Add to cart" : "Add"}
    </button>
  );
}
