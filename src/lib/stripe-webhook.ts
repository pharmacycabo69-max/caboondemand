// Stripe webhook helpers: signature check and the order notification email.
// Kept free of Next.js imports so tests can load this file directly.
import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Verifies a `Stripe-Signature` header against the raw request body, as described in
 * https://docs.stripe.com/webhooks#verify-manually. Rejects events older than `toleranceSec`.
 */
export function verifyStripeSignature(
  payload: string,
  header: string | null,
  secret: string,
  toleranceSec = 300,
  nowSec = Math.floor(Date.now() / 1000),
): boolean {
  if (!header || !secret) return false;
  let timestamp = "";
  const signatures: string[] = [];
  for (const part of header.split(",")) {
    const [k, v] = part.split("=", 2).map((s) => s?.trim());
    if (k === "t") timestamp = v ?? "";
    else if (k === "v1" && v) signatures.push(v);
  }
  const t = Number(timestamp);
  if (!timestamp || !Number.isFinite(t) || !signatures.length) return false;
  if (Math.abs(nowSec - t) > toleranceSec) return false;

  const expected = Buffer.from(createHmac("sha256", secret).update(`${timestamp}.${payload}`).digest("hex"));
  return signatures.some((sig) => {
    const given = Buffer.from(sig);
    return given.length === expected.length && timingSafeEqual(given, expected);
  });
}

export type PaidLine = { description: string; quantity: number; amount_total: number };

export type PaidSession = {
  id: string;
  livemode: boolean;
  amount_total: number | null;
  currency: string | null;
  payment_intent?: string | null;
  customer_details?: { email?: string | null; phone?: string | null; name?: string | null } | null;
  metadata?: Record<string, string> | null;
  success_url?: string | null;
};

// Marks the checkout sessions this site creates (see checkout-session.ts).
export const SITE_TAG = "caboondemand";

// The Stripe account is shared with the other brands, so this endpoint also receives their
// payments. Only act on sessions this site created: tagged with SITE_TAG, or (sessions created
// before the tag existed) returning to a caboondemand.com page.
export function isOwnSession(session: PaidSession): boolean {
  const site = session.metadata?.site;
  if (site) return site === SITE_TAG;
  try {
    return /(^|.)caboondemand.com$/.test(new URL(session.success_url ?? "").hostname);
  } catch {
    return false;
  }
}

const money = (cents: number, currency = "usd") =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: currency.toUpperCase() }).format(cents / 100);

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Builds the email the shop owner receives for each paid card order. */
export function orderEmail(session: PaidSession, lines: PaidLine[]) {
  const m = session.metadata ?? {};
  const currency = session.currency ?? "usd";
  const total = money(session.amount_total ?? 0, currency);
  const name = m.customer_name || session.customer_details?.name || "Customer";
  const phone = m.customer_phone || session.customer_details?.phone || "";
  const email = session.customer_details?.email || "";
  const waDigits = phone.replace(/\D/g, "");
  const dashboard = session.payment_intent
    ? `https://dashboard.stripe.com/${session.livemode ? "" : "test/"}payments/${session.payment_intent}`
    : "";
  const testTag = session.livemode ? "" : "[TEST] ";

  const fields: [string, string][] = [
    ["Name", name],
    ["Phone / WhatsApp", phone],
    ["Email", email],
    ["Deliver to", m.delivery_address ?? ""],
    ["When", m.delivery_time ?? ""],
    ["Notes", m.notes ?? ""],
    ["Age confirmed (alcohol)", m.age_confirmed ?? ""],
  ];
  const shown = fields.filter(([, v]) => v);

  const subject = `${testTag}New paid order ${total} – ${name}`;

  const text = [
    `${testTag}New card order paid: ${total}`,
    "",
    ...lines.map((l) => `• ${l.quantity} × ${l.description} — ${money(l.amount_total, currency)}`),
    "",
    `Total paid: ${total}`,
    "",
    ...shown.map(([k, v]) => `${k}: ${v}`),
    waDigits ? `\nWhatsApp the customer: https://wa.me/${waDigits}` : "",
    dashboard ? `Stripe payment: ${dashboard}` : "",
    `Stripe session: ${session.id}`,
  ]
    .filter((l) => l !== "")
    .join("\n");

  const row = (k: string, v: string) =>
    `<tr><td style="padding:4px 12px 4px 0;color:#64748b;vertical-align:top">${esc(k)}</td><td style="padding:4px 0">${esc(v)}</td></tr>`;
  const html = `<div style="font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#0f172a;max-width:560px">
<h2 style="margin:0 0 4px">${esc(testTag)}New paid order: ${esc(total)}</h2>
<p style="margin:0 0 16px;color:#64748b">Paid by card on caboondemand.com</p>
<table style="border-collapse:collapse;width:100%;margin-bottom:16px">
${lines
  .map(
    (l) =>
      `<tr><td style="padding:6px 0;border-bottom:1px solid #e2e8f0">${l.quantity} × ${esc(l.description)}</td><td style="padding:6px 0;border-bottom:1px solid #e2e8f0;text-align:right">${esc(money(l.amount_total, currency))}</td></tr>`,
  )
  .join("\n")}
<tr><td style="padding:8px 0;font-weight:700">Total paid</td><td style="padding:8px 0;text-align:right;font-weight:700">${esc(total)}</td></tr>
</table>
<table style="border-collapse:collapse;margin-bottom:16px">
${shown.map(([k, v]) => row(k, v)).join("\n")}
</table>
${waDigits ? `<p><a href="https://wa.me/${waDigits}" style="display:inline-block;background:#25D366;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none;font-weight:600">WhatsApp the customer</a></p>` : ""}
${dashboard ? `<p><a href="${esc(dashboard)}">View payment in Stripe</a></p>` : ""}
<p style="color:#94a3b8;font-size:12px">Stripe session ${esc(session.id)}</p>
</div>`;

  return { subject, text, html };
}
