"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/components/store/CartProvider";
import { store } from "@/config/store";
import { formatUSD } from "@/lib/money";
import { hasAlcohol, validateOrder, whatsappOrderMessage, type CustomerDetails } from "@/lib/order";
import { trackContact, whatsappHref } from "@/lib/contact";

const empty: CustomerDetails = { name: "", phone: "", email: "", address: "", deliveryTime: "", notes: "", ageConfirmed: false };

export default function CheckoutPage() {
  const { items, subtotal, ready } = useCart();
  const [form, setForm] = useState<CustomerDetails>(empty);
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  const lines = items.map((i) => ({ id: i.id, name: i.name, price: i.price, qty: i.qty, department: i.department }));
  const alcohol = hasAlcohol(lines);
  const total = subtotal + store.deliveryFeeCents;
  const set = (k: keyof CustomerDetails) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value }));

  function check() {
    const problems = validateOrder(lines, form, store);
    setErrors(problems);
    return problems.length === 0;
  }

  async function payByCard() {
    if (!check()) return;
    setBusy(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ items: items.map((i) => ({ id: i.id, qty: i.qty })), customer: form }),
      });
      const data = await res.json();
      if (res.ok && data.url) {
        window.location.href = data.url;
        return;
      }
      setErrors(data.errors ?? ["Card payment is not available right now. Please order on WhatsApp."]);
    } catch {
      setErrors(["Network error. Please try again or order on WhatsApp."]);
    }
    setBusy(false);
  }

  function orderOnWhatsApp() {
    if (!check()) return;
    trackContact("whatsapp", "checkout-order");
    window.open(whatsappHref(whatsappOrderMessage(lines, form, store.deliveryFeeCents), true), "_blank", "noopener,noreferrer");
  }

  if (!ready) return <main className="mx-auto max-w-4xl px-4 py-12" />;
  if (!items.length) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-brand-navy">Your cart is empty</h1>
        <Link href="/shop" className="mt-6 inline-block rounded-xl bg-brand-green px-6 py-3 font-semibold text-white">Start shopping</Link>
      </main>
    );
  }

  const input = "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-brand-green";

  return (
    <main className="mx-auto grid max-w-5xl gap-10 px-4 py-10 md:grid-cols-[1.4fr_1fr]">
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); payByCard(); }} noValidate>
        <h1 className="text-2xl font-bold text-brand-navy">Delivery details</h1>
        <label className="block text-sm font-medium">Full name<input className={input} value={form.name} onChange={set("name")} autoComplete="name" required /></label>
        <label className="block text-sm font-medium">WhatsApp / phone<input className={input} value={form.phone} onChange={set("phone")} autoComplete="tel" inputMode="tel" required /></label>
        <label className="block text-sm font-medium">Email (for your receipt, optional)<input className={input} type="email" value={form.email} onChange={set("email")} autoComplete="email" /></label>
        <label className="block text-sm font-medium">Villa, hotel or address<textarea className={input} rows={2} value={form.address} onChange={set("address")} placeholder="Villa name, unit, area (e.g. Pedregal, Cabo San Lucas)" required /></label>
        <label className="block text-sm font-medium">Preferred delivery time (optional)<input className={input} value={form.deliveryTime} onChange={set("deliveryTime")} placeholder="ASAP, or e.g. Saturday 4 PM" /></label>
        <label className="block text-sm font-medium">Notes (optional)<textarea className={input} rows={2} value={form.notes} onChange={set("notes")} placeholder="Gate code, substitutions, cold delivery…" /></label>
        {alcohol && (
          <label className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
            <input type="checkbox" checked={!!form.ageConfirmed} onChange={set("ageConfirmed")} className="mt-1" />
            I am {store.alcoholMinAge} or older and will show a valid government ID when the alcohol is delivered.
          </label>
        )}

        {errors.length > 0 && (
          <ul role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {errors.map((e) => <li key={e}>{e}</li>)}
          </ul>
        )}

        <div className="flex flex-col gap-3 sm:flex-row">
          <button type="submit" disabled={busy} className="flex-1 rounded-xl bg-brand-navy px-6 py-3.5 font-semibold text-white disabled:opacity-60">
            {busy ? "Redirecting…" : `Pay ${formatUSD(total)} by card`}
          </button>
          <button type="button" onClick={orderOnWhatsApp} className="flex-1 rounded-xl bg-brand-green px-6 py-3.5 font-semibold text-white">
            Order on WhatsApp
          </button>
        </div>
        <p className="text-xs text-slate-500">
          Card payments are processed securely by Stripe. WhatsApp orders are confirmed by our team, and you can pay by card or cash on delivery.
        </p>
      </form>

      <aside className="h-fit rounded-2xl border border-slate-200 p-5">
        <h2 className="font-semibold text-brand-navy">Order summary</h2>
        <ul className="mt-4 space-y-2 text-sm">
          {items.map((i) => (
            <li key={i.id} className="flex justify-between gap-3">
              <span>{i.qty} × {i.name}</span>
              <span className="shrink-0">{formatUSD(i.price * i.qty)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 space-y-1 border-t border-slate-200 pt-4 text-sm">
          <p className="flex justify-between"><span>Subtotal</span><span>{formatUSD(subtotal)}</span></p>
          {store.deliveryFeeCents > 0 && <p className="flex justify-between"><span>Delivery</span><span>{formatUSD(store.deliveryFeeCents)}</span></p>}
          <p className="flex justify-between text-base font-bold"><span>Total</span><span>{formatUSD(total)}</span></p>
        </div>
      </aside>
    </main>
  );
}
