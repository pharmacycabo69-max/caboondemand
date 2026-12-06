"use client";

import Link from "next/link";
import { useCart } from "@/components/store/CartProvider";
import { store } from "@/config/store";
import { formatUSD } from "@/lib/money";

export default function CartPage() {
  const { items, subtotal, setQty, remove, ready } = useCart();
  const short = store.minimumOrderCents - subtotal;

  if (!ready) return <main className="mx-auto max-w-4xl px-4 py-12" />;

  if (!items.length) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-brand-navy">Your cart is empty</h1>
        <Link href="/shop" className="mt-6 inline-block rounded-xl bg-brand-green px-6 py-3 font-semibold text-white">Start shopping</Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-2xl font-bold text-brand-navy">Your cart</h1>
      <ul className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
        {items.map((i) => (
          <li key={i.id} className="flex items-center gap-4 py-4">
            {i.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={i.image} alt="" className="h-16 w-16 rounded-lg border border-slate-200 object-contain p-1" />
            )}
            <div className="flex-1">
              <Link href={`/product/${i.slug}`} className="font-medium text-slate-800 hover:underline">{i.name}</Link>
              <p className="text-sm text-slate-500">{formatUSD(i.price)} each</p>
            </div>
            <div className="flex items-center gap-2">
              <button aria-label={`Decrease ${i.name}`} onClick={() => setQty(i.id, i.qty - 1)} className="h-8 w-8 rounded border border-slate-300">−</button>
              <span className="w-6 text-center" aria-live="polite">{i.qty}</span>
              <button aria-label={`Increase ${i.name}`} onClick={() => setQty(i.id, i.qty + 1)} className="h-8 w-8 rounded border border-slate-300">+</button>
            </div>
            <p className="w-20 text-right font-semibold">{formatUSD(i.price * i.qty)}</p>
            <button onClick={() => remove(i.id)} className="text-sm text-slate-400 hover:text-red-600">Remove</button>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-col items-end gap-2">
        <p className="text-lg">Subtotal: <span className="font-bold">{formatUSD(subtotal)}</span></p>
        {short > 0 && (
          <p className="text-sm text-amber-700">Add {formatUSD(short)} more to reach the {formatUSD(store.minimumOrderCents)} minimum for delivery.</p>
        )}
        <Link
          href="/checkout"
          aria-disabled={short > 0}
          className={`mt-2 rounded-xl px-8 py-3 font-semibold text-white ${short > 0 ? "pointer-events-none bg-slate-300" : "bg-brand-green hover:bg-[#187058]"}`}
        >
          Checkout
        </Link>
      </div>
    </main>
  );
}
