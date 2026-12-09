// Builds the Stripe Checkout Session request (form body for POST /v1/checkout/sessions).
// Pure and free of Next.js imports so it can be unit-tested. Amounts are integer cents
// computed on the server; no Stripe Price IDs are used (inline price_data).
import { slotLabel, type CustomerDetails, type OrderLine } from "./order.ts";
import { SITE_TAG } from "./stripe-webhook.ts";

// Stripe limits: metadata values ≤ 500 characters, product names ≤ 250 (we keep well below).
const META_MAX = 500;
const NAME_MAX = 250;
const fit = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

export type SessionInput = {
  lines: OrderLine[];
  /** Absolute or site-relative image per catalog id, when the product has a photo. */
  imageOf: (id: number) => string | null;
  customer: CustomerDetails;
  deliveryFee: number;
  tipAmount: number;
  origin: string;
  currency: string;
};

export function checkoutSessionForm({ lines, imageOf, customer, deliveryFee, tipAmount, origin, currency }: SessionInput): URLSearchParams {
  const form = new URLSearchParams();
  form.set("mode", "payment");
  form.set("success_url", `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`);
  form.set("cancel_url", `${origin}/checkout`);
  if (customer.email) form.set("customer_email", customer.email);

  let i = 0;
  const item = (name: string, unitAmount: number, qty: number, extra?: (prefix: string) => void) => {
    if (!Number.isInteger(unitAmount) || unitAmount <= 0) throw new Error(`invalid amount for ${name}`);
    const p = `line_items[${i++}]`;
    form.set(`${p}[quantity]`, String(qty));
    form.set(`${p}[price_data][currency]`, currency);
    form.set(`${p}[price_data][unit_amount]`, String(unitAmount));
    form.set(`${p}[price_data][product_data][name]`, fit(name, NAME_MAX));
    extra?.(p);
  };

  for (const l of lines) {
    item(l.name, l.price, l.qty, (p) => {
      form.set(`${p}[price_data][product_data][metadata][catalog_id]`, String(l.id));
      const image = imageOf(l.id);
      if (image) form.set(`${p}[price_data][product_data][images][0]`, image.startsWith("/") ? `${origin}${image}` : image);
    });
  }
  if (deliveryFee > 0) item(`Delivery · ${customer.zone}`, deliveryFee, 1);
  if (tipAmount > 0) item("Tip for the delivery team", tipAmount, 1);

  const meta: Record<string, string | undefined> = {
    site: SITE_TAG,
    tip_cents: tipAmount > 0 ? String(tipAmount) : undefined,
    customer_name: customer.name,
    customer_phone: customer.phone,
    delivery_address: `${customer.address} (${customer.zone})`,
    delivery_fee: deliveryFee > 0 ? `$${(deliveryFee / 100).toFixed(2)}` : "FREE",
    delivery_time: customer.deliveryTime,
    // Machine-readable date and window, for QuickTurno.
    delivery_date: customer.deliveryDate,
    delivery_window: customer.deliverySlot ? slotLabel(customer.deliverySlot) : undefined,
    notes: customer.notes,
    age_confirmed: customer.ageConfirmed ? "yes" : "n/a",
  };
  for (const [k, v] of Object.entries(meta)) if (v) form.set(`metadata[${k}]`, fit(v, META_MAX));
  return form;
}
