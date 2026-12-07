"use client";

import { useEffect, useRef, useState } from "react";
import type { DepartmentSlug } from "@/config/store";
import { store } from "@/config/store";
import { formatPrice } from "@/lib/money";
import { AddToCartButton } from "./AddToCartButton";
import { useCart } from "./CartProvider";

type Hit = { id: number; slug: string; name: string; price: number; image: string | null; department: DepartmentSlug };

/** "Don't forget" row in the cart: one-tap extras, pitched toward free delivery when it's close. */
export function CartQuickAdds() {
  const { items, subtotal } = useCart();
  const [shown, setShown] = useState<Hit[]>([]);
  // Skip what was already in the cart on arrival; items added here stay visible (as a stepper).
  const initial = useRef(items.map((i) => i.id));

  useEffect(() => {
    fetch(`/api/search?ids=${store.quickAdds.join(",")}`)
      .then((r) => r.json())
      .then((d: { items?: Hit[] }) => setShown((d.items ?? []).filter((h) => !initial.current.includes(h.id)).slice(0, 4)))
      .catch(() => {});
  }, []);

  if (!shown.length) return null;

  const toFree = store.freeDeliveryFromCents - subtotal;
  return (
    <section className="mt-6 rounded-3xl border border-sand-dark p-4 md:p-5">
      <p className="eyebrow">{toFree > 0 ? `Add ${formatPrice(toFree)} for free delivery` : "Don't forget"}</p>
      <h2 className="mt-1 font-display text-xl text-brand-navy">Villa favorites, one tap away</h2>
      <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {shown.map((p) => (
          <li key={p.id} className="flex flex-col">
            <div className="aspect-square overflow-hidden rounded-xl bg-ivory ring-1 ring-sand-dark/70">
              {p.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.image} alt="" loading="lazy" className="h-full w-full object-contain p-3 mix-blend-multiply" />
              )}
            </div>
            <p className="mt-2 line-clamp-2 min-h-[2.5rem] text-[13px] leading-5 text-slate-600">{p.name}</p>
            <p className="text-sm font-semibold text-brand-navy">{formatPrice(p.price)}</p>
            <div className="mt-2">
              <AddToCartButton item={p} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
