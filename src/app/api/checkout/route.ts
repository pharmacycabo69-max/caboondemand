import { NextResponse } from "next/server";
import { getProductById } from "@/lib/catalog";
import { store } from "@/config/store";
import { site } from "@/config/site";
import { checkoutSessionForm } from "@/lib/checkout-session";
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
  let form: URLSearchParams;
  try {
    form = checkoutSessionForm({
      lines,
      imageOf: (id) => getProductById(id)?.image ?? null,
      customer,
      deliveryFee,
      tipAmount,
      origin,
      currency: store.currency,
    });
  } catch (err) {
    // A product without a valid price: never send it to Stripe.
    console.error("checkout form", (err as Error).message);
    return NextResponse.json({ errors: ["An item in your cart can’t be paid by card right now. Please order it on WhatsApp."] }, { status: 400 });
  }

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
