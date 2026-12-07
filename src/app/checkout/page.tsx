"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/components/store/CartProvider";
import { track } from "@/lib/analytics";
import { store } from "@/config/store";
import { formatUSD } from "@/lib/money";
import {
  addDays,
  availableSlots,
  caboNow,
  dateLabel,
  hasAlcohol,
  scheduleLabel,
  slotLabel,
  tipLabel,
  validateOrder,
  validateSchedule,
  whatsappOrderMessage,
  type CustomerDetails,
} from "@/lib/order";
import { trackContact, whatsappHref } from "@/lib/contact";

// Contact and address are remembered on this device so the next order is one tap.
const SAVED_KEY = "cod-customer";
const SAVED_FIELDS = ["name", "phone", "email", "zone", "address"] as const;

function rememberCustomer(form: CustomerDetails) {
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(Object.fromEntries(SAVED_FIELDS.map((k) => [k, form[k] ?? ""]))));
  } catch {
    /* private mode: nothing to remember */
  }
}

const empty: CustomerDetails = { name: "", phone: "", email: "", address: "", zone: "", deliveryTime: "", notes: "", ageConfirmed: false };

/** First date (from today) that still has a delivery window, and its first window. */
function firstAvailable() {
  const today = caboNow().date;
  for (let d = 0; d <= 2; d++) {
    const date = addDays(today, d);
    const slots = availableSlots(date, store);
    if (slots.length) return { date, slot: slots[0] };
  }
  return { date: addDays(today, 1), slot: "" };
}

export default function CheckoutPage() {
  const { items, subtotal, ready, tip, tipAmount, deliveryFee } = useCart();
  const [form, setForm] = useState<CustomerDetails>(() => {
    const first = firstAvailable();
    return { ...empty, deliveryDate: first.date, deliverySlot: first.slot };
  });
  const [errors, setErrors] = useState<string[]>([]);
  const [returning, setReturning] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(SAVED_KEY) ?? "null") as Partial<CustomerDetails> | null;
      if (!saved?.name) return;
      const zone = saved.zone && (store.zones as readonly string[]).includes(saved.zone) ? saved.zone : "";
      setForm((f) => ({ ...f, ...saved, zone }));
      setReturning(true);
    } catch {
      /* ignore a corrupt entry */
    }
  }, []);
  const [busy, setBusy] = useState(false);
  const [checkoutTracked, setCheckoutTracked] = useState(false);
  useEffect(() => {
    if (!ready || checkoutTracked || !items.length) return;
    setCheckoutTracked(true);
    track.beginCheckout(items);
  }, [ready, items, checkoutTracked]);

  const lines = items.map((i) => ({ id: i.id, name: i.name, price: i.price, qty: i.qty, department: i.department }));
  const alcohol = hasAlcohol(lines);
  const total = subtotal + deliveryFee + tipAmount;
  const set = (k: keyof CustomerDetails) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value }));

  const today = caboNow().date;
  const quickDates = Array.from({ length: 7 }, (_, i) => addDays(today, i)).filter((d) => availableSlots(d, store).length);
  const date = form.deliveryDate ?? "";
  const slots = availableSlots(date, store);
  const preArrival = date > today;
  const pickDate = (d: string) => setForm((f) => {
    const open = availableSlots(d, store);
    return { ...f, deliveryDate: d, deliverySlot: open.includes(f.deliverySlot ?? "") ? f.deliverySlot : open[0] ?? "" };
  });

  /** The form with the human-readable delivery time filled in. */
  const withSchedule = (): CustomerDetails =>
    ({ ...form, deliveryTime: form.deliveryDate && form.deliverySlot ? scheduleLabel(form.deliveryDate, form.deliverySlot) : "" });

  function check() {
    const problems = validateOrder(lines, form, store);
    const scheduleError = validateSchedule(form.deliveryDate, form.deliverySlot, store);
    if (scheduleError) problems.push(scheduleError);
    setErrors(problems);
    return problems.length === 0;
  }

  async function payByCard() {
    if (!check()) return;
    rememberCustomer(form);
    track.addShippingInfo(items, form.zone ?? "");
    track.addPaymentInfo(items);
    setBusy(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ items: items.map((i) => ({ id: i.id, qty: i.qty })), customer: withSchedule(), tip }),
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
    rememberCustomer(form);
    trackContact("whatsapp", "checkout-order");
    window.open(whatsappHref(whatsappOrderMessage(lines, withSchedule(), deliveryFee, tip), true), "_blank", "noopener,noreferrer");
  }

  if (!ready) return <main className="mx-auto max-w-4xl px-4 py-12" />;
  if (!items.length) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-brand-navy">Your cart is empty</h1>
        <Link href="/shop" className="mt-6 inline-flex h-14 items-center rounded-full bg-brand-navy px-8 font-semibold text-white">Start shopping</Link>
      </main>
    );
  }

  const input =
    "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-base outline-none transition focus:border-brand-green focus:ring-2 focus:ring-brand-green/20 md:text-sm";
  const label = "block text-sm font-medium text-slate-700";

  return (
    <main className="mx-auto grid max-w-5xl grid-cols-[minmax(0,1fr)] gap-6 px-4 py-6 md:grid-cols-[1.4fr_1fr] md:gap-10 md:py-10">
      <form className="order-2 min-w-0 space-y-4 md:order-1" onSubmit={(e) => { e.preventDefault(); payByCard(); }} noValidate>
        <h1 className="font-display text-3xl font-medium text-brand-navy">Delivery details</h1>
        <p className="-mt-2 text-sm text-slate-500">
          {returning ? `Welcome back, ${form.name.split(" ")[0]}. We filled in your details from last time.` : "Order now for today, or schedule it for the day you arrive."}
        </p>
        <label className={label}>Full name<input className={input} value={form.name} onChange={set("name")} autoComplete="name" required /></label>
        <label className={label}>WhatsApp / phone<input className={input} value={form.phone} onChange={set("phone")} autoComplete="tel" inputMode="tel" required /></label>
        <label className={label}>Email (for your receipt, optional)<input className={input} type="email" value={form.email} onChange={set("email")} autoComplete="email" /></label>
        <label className={label}>
          Delivery area
          <select className={input} value={form.zone} onChange={set("zone")} required>
            <option value="" disabled>Choose your area</option>
            {store.zones.map((z) => <option key={z} value={z}>{z}</option>)}
          </select>
        </label>
        <label className={label}>Villa, hotel or address<textarea className={input} rows={2} value={form.address} onChange={set("address")} autoComplete="street-address" placeholder="Villa name, unit, neighborhood (e.g. Villa Azul, Pedregal)" required /></label>

        <fieldset className="min-w-0 space-y-3">
          <legend className={label}>Delivery day</legend>
          <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
            {quickDates.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => pickDate(d)}
                aria-pressed={date === d}
                className={`flex min-w-[76px] shrink-0 flex-col items-center rounded-2xl border px-3 py-2 text-sm transition ${
                  date === d ? "border-brand-green bg-brand-green text-white" : "border-slate-200 bg-white text-brand-navy hover:border-brand-green/50"
                }`}
              >
                <span className="font-semibold">{d === today ? "Today" : d === addDays(today, 1) ? "Tomorrow" : dateLabel(d).split(",")[0]}</span>
                <span className={`text-xs ${date === d ? "text-white/80" : "text-slate-500"}`}>{dateLabel(d).split(", ")[1]}</span>
              </button>
            ))}
          </div>
          <label className="block text-xs text-slate-500">
            Arriving later? Pick any date up to {store.maxDaysAhead} days ahead:
            <input
              type="date"
              className={input}
              value={date}
              min={quickDates[0] ?? today}
              max={addDays(today, store.maxDaysAhead)}
              onChange={(e) => pickDate(e.target.value)}
            />
          </label>
        </fieldset>

        <fieldset className="min-w-0">
          <legend className={label}>Delivery time <span className="font-normal text-slate-500">(Cabo time)</span></legend>
          {slots.length ? (
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {slots.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, deliverySlot: s }))}
                  aria-pressed={form.deliverySlot === s}
                  className={`rounded-xl border px-3 py-2.5 text-sm font-medium transition ${s === "asap" ? "col-span-2 sm:col-span-3" : ""} ${
                    form.deliverySlot === s ? "border-brand-green bg-brand-green text-white" : "border-slate-200 bg-white text-brand-navy hover:border-brand-green/50"
                  }`}
                >
                  {slotLabel(s)}
                </button>
              ))}
            </div>
          ) : (
            <p className="mt-2 rounded-xl bg-slate-50 p-3 text-sm text-slate-600">No delivery windows left on this day. Please pick another date.</p>
          )}
        </fieldset>

        {preArrival && (
          <p className="rounded-2xl bg-sky-50 p-4 text-sm text-sky-900">
            <b>Villa stocking before you arrive?</b> Tell us in the notes who will let us in (concierge, property manager or gate code)
            and if you’d like the groceries put away in the fridge.
          </p>
        )}
        <label className={label}>Notes (optional)<textarea className={input} rows={2} value={form.notes} onChange={set("notes")} placeholder={preArrival ? "Property manager contact, gate code, put groceries in the fridge…" : "Gate code, substitutions, cold delivery…"} /></label>
        {alcohol && (
          <label className="flex items-start gap-3 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">
            <input type="checkbox" checked={!!form.ageConfirmed} onChange={set("ageConfirmed")} className="mt-0.5 h-5 w-5 accent-brand-green" />
            I am {store.alcoholMinAge} or older and will show a valid government ID when the alcohol is delivered.
          </label>
        )}

        {errors.length > 0 && (
          <ul role="alert" className="space-y-1 rounded-2xl bg-red-50 p-4 text-sm text-red-700">
            {errors.map((e) => <li key={e}>{e}</li>)}
          </ul>
        )}

        <div className="flex flex-col gap-3 pt-2 sm:flex-row">
          <button type="submit" disabled={busy} className="h-14 flex-1 rounded-full bg-brand-navy px-6 font-semibold text-white shadow-lg shadow-brand-navy/20 transition hover:bg-brand-navy/90 disabled:opacity-60">
            {busy ? "Redirecting…" : `Pay ${formatUSD(total)} by card`}
          </button>
          <button type="button" onClick={orderOnWhatsApp} className="h-14 flex-1 rounded-full bg-brand-green px-6 font-semibold text-white transition hover:bg-brand-green-dark">
            Order on WhatsApp
          </button>
        </div>
        <p className="text-xs text-slate-500">
          Card payments are processed securely by Stripe. WhatsApp orders are confirmed by our team, and you can pay by card or cash on delivery.
        </p>
      </form>

      <aside className="order-1 h-fit rounded-3xl bg-sand p-5 md:sticky md:top-32 md:order-2 md:p-6">
        <h2 className="font-display text-xl font-medium text-brand-navy">Order summary</h2>
        <ul className="mt-4 space-y-2 text-sm">
          {items.map((i) => (
            <li key={i.id} className="flex justify-between gap-3">
              <span className="text-slate-700">{i.qty} × {i.name}</span>
              <span className="shrink-0">{formatUSD(i.price * i.qty)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 space-y-1 border-t border-black/10 pt-4 text-sm">
          <p className="flex justify-between"><span>Subtotal</span><span>{formatUSD(subtotal)}</span></p>
          {store.deliveryFeeCents > 0 && (
            <p className="flex justify-between">
              <span>Delivery</span>
              {deliveryFee > 0 ? <span>{formatUSD(deliveryFee)}</span> : <span className="font-semibold text-brand-green">FREE</span>}
            </p>
          )}
          <p className="flex justify-between">
            <span>{tipAmount > 0 ? tipLabel(tip) : "Tip"}</span>
            <span>
              {tipAmount > 0 ? formatUSD(tipAmount) : "None"}{" "}
              <Link href="/cart" className="ml-1 text-xs font-semibold text-brand-green hover:underline">Edit</Link>
            </span>
          </p>
          <p className="flex justify-between text-base font-bold"><span>Total</span><span>{formatUSD(total)}</span></p>
        </div>
      </aside>
    </main>
  );
}
