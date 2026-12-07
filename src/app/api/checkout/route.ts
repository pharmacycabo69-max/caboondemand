import { NextResponse } from "next/server";
import { getProductById } from "@/lib/catalog";
import { store } from "@/config/store";
import { site } from "@/config/site";
import {
  deliveryFeeFor,
  scheduleLabel,
  subtotalOf,
  tipCents,
  validateOrder,
  validateSchedule,
  validateTip,
  type CustomerDetails,
  type OrderLine,
  type TipChoice,
} from "@/lib/order";

// Creates a Stripe Checkout Session. Prices always come from the server-side
// catalog, never from the browser. Uses Stripe's REST API directly (no SDK).
//
// Env:
//   STRIPE_SECRET_KEY  sk_test_... (live keys are refused unless STRIPE_ALLOW_LIVE=true)
//   NEXT_PUBLIC_SITE_URL  optional, defaults to the request origin

const clip = (s: unknown, n = 450) => String(s ?? "").slice(0, n);

export async function POST(req: Request) {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    return NextResponse.json({ errors: ["Card payment is not configured yet. Please order on WhatsApp."] }, { status: 503 });
  }
  if (!key.startsWith("sk_test_") && process.env.STRIPE_ALLOW_LIVE !== "true") {
    return NextResponse.json({ errors: ["Card payment is in test mode only."] }, { status: 503 });
  }

  let body: { items?: { id: number; qty: number }[]; customer?: CustomerDetails; tip?: TipChoice };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ errors: ["Invalid request."] }, { status: 400 });
  }

  const lines: OrderLine[] = [];
  for (const { id, qty } of body.items ?? []) {
    const product = getProductById(Number(id));
    if (!product || !product.purchasable) {
      return NextResponse.json({ errors: ["An item in your cart is no longer available. Please review your cart."] }, { status: 400 });
    }
    lines.push({ id: product.id, name: product.name, price: product.price, qty: Number(qty), department: product.department });
  }
  const customer: CustomerDetails = {
    name: clip(body.customer?.name, 120),
    phone: clip(body.customer?.phone, 40),
    email: clip(body.customer?.email, 120) || undefined,
    address: clip(body.customer?.address),
    zone: clip(body.customer?.zone, 60),
    deliveryDate: clip(body.customer?.deliveryDate, 10),
    deliverySlot: clip(body.customer?.deliverySlot, 10),
    notes: clip(body.customer?.notes) || undefined,
    ageConfirmed: Boolean(body.customer?.ageConfirmed),
  };

  const errors = validateOrder(lines, customer, store);
  const scheduleError = validateSchedule(customer.deliveryDate, customer.deliverySlot, store);
  if (scheduleError) errors.push(scheduleError);
  else customer.deliveryTime = scheduleLabel(customer.deliveryDate!, customer.deliverySlot!);
  // Tip and delivery fee are re-computed on the server-side subtotal; the browser's amounts are never trusted.
  const subtotal = subtotalOf(lines);
  const deliveryFee = deliveryFeeFor(subtotal, store);
  const tip: TipChoice = body.tip ?? { kind: "none" };
  const tipError = validateTip(tip, subtotal);
  if (tipError) errors.push(tipError);
  const tipAmount = tipError ? 0 : tipCents(tip, subtotal);
  if (errors.length) return NextResponse.json({ errors }, { status: 400 });

  const origin = process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin || site.url;
  const form = new URLSearchParams();
  form.set("mode", "payment");
  form.set("success_url", `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`);
  form.set("cancel_url", `${origin}/checkout`);
  if (customer.email) form.set("customer_email", customer.email);
  lines.forEach((l, i) => {
    const product = getProductById(l.id)!;
    form.set(`line_items[${i}][quantity]`, String(l.qty));
    form.set(`line_items[${i}][price_data][currency]`, store.currency);
    form.set(`line_items[${i}][price_data][unit_amount]`, String(l.price));
    form.set(`line_items[${i}][price_data][product_data][name]`, l.name);
    form.set(`line_items[${i}][price_data][product_data][metadata][catalog_id]`, String(l.id));
    if (product.image) {
      const image = product.image.startsWith("/") ? `${origin}${product.image}` : product.image;
      form.set(`line_items[${i}][price_data][product_data][images][0]`, image);
    }
  });
  if (deliveryFee > 0) {
    const i = lines.length;
    form.set(`line_items[${i}][quantity]`, "1");
    form.set(`line_items[${i}][price_data][currency]`, store.currency);
    form.set(`line_items[${i}][price_data][unit_amount]`, String(deliveryFee));
    form.set(`line_items[${i}][price_data][product_data][name]`, `Delivery · ${customer.zone}`);
  }
  if (tipAmount > 0) {
    const i = lines.length + (deliveryFee > 0 ? 1 : 0);
    form.set(`line_items[${i}][quantity]`, "1");
    form.set(`line_items[${i}][price_data][currency]`, store.currency);
    form.set(`line_items[${i}][price_data][unit_amount]`, String(tipAmount));
    form.set(`line_items[${i}][price_data][product_data][name]`, "Tip for the delivery team");
  }
  const meta: Record<string, string | undefined> = {
    tip_cents: tipAmount > 0 ? String(tipAmount) : undefined,
    customer_name: customer.name,
    customer_phone: customer.phone,
    delivery_address: `${customer.address} (${customer.zone})`,
    delivery_fee: deliveryFee > 0 ? `$${(deliveryFee / 100).toFixed(2)}` : "FREE",
    delivery_time: customer.deliveryTime,
    notes: customer.notes,
    age_confirmed: customer.ageConfirmed ? "yes" : "n/a",
  };
  for (const [k, v] of Object.entries(meta)) if (v) form.set(`metadata[${k}]`, v);

  const failed = NextResponse.json(
    { errors: ["Card payment failed to start. Please try again or order on WhatsApp."] },
    { status: 502 },
  );
  try {
    const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/x-www-form-urlencoded" },
      body: form,
    });
    const data = await res.json();
    if (!res.ok || !data.url) {
      console.error("stripe checkout error", data?.error?.message);
      return failed;
    }
    return NextResponse.json({ url: data.url });
  } catch (err) {
    console.error("stripe checkout network error", (err as Error).message);
    return failed;
  }
}
