"use client";

import Link from "next/link";
import { useCart } from "@/components/store/CartProvider";
import { BagIcon, MinusIcon, PlusIcon, TrashIcon } from "@/components/store/Icons";
import { store } from "@/config/store";
import { formatUSD } from "@/lib/money";
import { TipSelector } from "@/components/store/TipSelector";
import { tipLabel } from "@/lib/order";

export default function CartPage() {
  const { items, subtotal, setQty, remove, ready, tip, tipAmount } = useCart();
  const total = subtotal + store.deliveryFeeCents + tipAmount;
  const short = store.minimumOrderCents - subtotal;
  const progress = Math.min(100, Math.round((subtotal / store.minimumOrderCents) * 100));

  if (!ready) return <main className="mx-auto min-h-[50vh] max-w-4xl px-4 py-12" />;

  if (!items.length) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 py-16 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-sand text-brand-green"><BagIcon className="h-7 w-7" /></span>
        <h1 className="mt-5 font-display text-3xl font-semibold text-brand-navy">Your cart is empty</h1>
        <p className="mt-2 text-slate-600">Groceries, drinks, flowers and more, delivered to your villa.</p>
        <Link href="/shop" className="mt-7 inline-flex h-14 items-center rounded-full bg-brand-navy px-8 font-semibold text-white">Start shopping</Link>
      </main>
    );
  }

  const checkout = (
    <Link
      href="/checkout"
      aria-disabled={short > 0}
      className={`flex h-14 w-full items-center justify-center rounded-full text-base font-semibold text-white transition ${
        short > 0 ? "pointer-events-none bg-slate-300" : "bg-brand-green shadow-lg shadow-brand-green/25 hover:bg-brand-green-dark"
      }`}
    >
      {short > 0 ? `Add ${formatUSD(short)} to checkout` : `Checkout · ${formatUSD(total)}`}
    </Link>
  );

  return (
    <main className="mx-auto max-w-5xl px-4 py-6 md:py-10">
      <h1 className="font-display text-3xl font-semibold text-brand-navy">Your cart</h1>
      <p className="mt-1 text-sm text-slate-500">
        {(() => { const n = items.reduce((t, i) => t + i.qty, 0); return `${n} ${n === 1 ? "item" : "items"}`; })()}
      </p>

      <div className="mt-6 grid gap-8 md:grid-cols-[1.5fr_1fr]">
        <ul className="divide-y divide-slate-100">
          {items.map((i) => (
            <li key={i.id} className="flex gap-4 py-4 first:pt-0">
              <Link href={`/product/${i.slug}`} className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-sand/70">
                {i.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={i.image} alt="" className="h-full w-full object-contain p-2 mix-blend-multiply" />
                )}
              </Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-3">
                  <Link href={`/product/${i.slug}`} className="line-clamp-2 text-sm font-medium text-slate-800 hover:underline">{i.name}</Link>
                  <p className="shrink-0 font-semibold text-brand-navy">{formatUSD(i.price * i.qty)}</p>
                </div>
                <p className="text-xs text-slate-500">{formatUSD(i.price)} each</p>
                <div className="mt-auto flex items-center justify-between pt-2">
                  <div className="flex items-center rounded-full border border-slate-200">
                    <button aria-label={`Decrease ${i.name}`} onClick={() => setQty(i.id, i.qty - 1)} className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-slate-100"><MinusIcon className="h-4 w-4" /></button>
                    <span className="w-7 text-center text-sm font-semibold" aria-live="polite">{i.qty}</span>
                    <button aria-label={`Increase ${i.name}`} onClick={() => setQty(i.id, i.qty + 1)} className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-slate-100"><PlusIcon className="h-4 w-4" /></button>
                  </div>
                  <button onClick={() => remove(i.id)} aria-label={`Remove ${i.name}`} className="rounded-full p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"><TrashIcon className="h-4 w-4" /></button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <aside className="h-fit rounded-3xl bg-sand p-5 md:sticky md:top-32 md:p-6">
          <div className="flex justify-between text-sm"><span>Subtotal</span><span className="font-semibold">{formatUSD(subtotal)}</span></div>
          {store.deliveryFeeCents > 0 && (
            <div className="mt-2 flex justify-between text-sm"><span>Delivery</span><span>{formatUSD(store.deliveryFeeCents)}</span></div>
          )}
          {tipAmount > 0 && (
            <div className="mt-2 flex justify-between text-sm"><span>{tipLabel(tip)}</span><span>{formatUSD(tipAmount)}</span></div>
          )}
          <div className="mt-3 flex justify-between border-t border-black/10 pt-3 text-base font-bold text-brand-navy"><span>Total</span><span>{formatUSD(total)}</span></div>
          <div className="mt-4">
            <div className="h-2 overflow-hidden rounded-full bg-white">
              <div className={`h-full rounded-full transition-all ${short > 0 ? "bg-coral" : "bg-brand-green"}`} style={{ width: `${progress}%` }} />
            </div>
            <p className="mt-2 text-xs text-slate-600">
              {short > 0
                ? `Add ${formatUSD(short)} more to reach the ${formatUSD(store.minimumOrderCents)} delivery minimum.`
                : "You’ve reached the delivery minimum."}
            </p>
          </div>
          <div className="mt-5"><TipSelector /></div>
          <div className="mt-5 hidden md:block">{checkout}</div>
          <Link href="/shop" className="mt-3 block text-center text-sm font-semibold text-brand-green hover:underline">Continue shopping</Link>
        </aside>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 p-3 backdrop-blur-md md:hidden" style={{ paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom))" }}>
        {checkout}
      </div>
    </main>
  );
}
