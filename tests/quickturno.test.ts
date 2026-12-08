import { test } from "node:test";
import assert from "node:assert/strict";
import { forwardToQuickTurno, orderSummary, quickTurnoPayload } from "../src/lib/quickturno.ts";
import type { PaidLine, PaidSession } from "../src/lib/stripe-webhook.ts";

const session: PaidSession = {
  id: "cs_test_9",
  livemode: false,
  amount_total: 14500,
  currency: "usd",
  payment_intent: "pi_9",
  customer_details: { email: "ana@example.com", phone: "+1 555", name: "Card Name" },
  metadata: {
    customer_name: "Ana",
    customer_phone: "+52 624 111 2222",
    delivery_address: "Villa Azul 3 (Cabo San Lucas)",
    delivery_time: "Sat, Dec 12 · 2–4 PM",
    delivery_date: "2026-12-12",
    delivery_window: "2–4 PM",
    delivery_fee: "FREE",
    age_confirmed: "yes",
    tip_cents: "1500",
    notes: "Gate code 1234",
  },
};
const lines: PaidLine[] = [
  { description: "Tequila Clase Azul Plata 750 ml", quantity: 1, amount_total: 12000 },
  { description: "Delivery · Cabo San Lucas", quantity: 1, amount_total: 0 },
  { description: "Tip for the delivery team", quantity: 1, amount_total: 1500 },
];
const env = { TURNO_WEBHOOK_URL: "https://turno.example/hook", WEB_PAYMENT_SECRET: "s3cret" };

test("payload follows the clinic's QuickTurno contract", () => {
  const p = quickTurnoPayload(session, lines, env);
  assert.equal(p.org_slug, "cabo-pharmacy");
  assert.equal(p.source, "caboondemand");
  assert.equal(p.payment_ref, "pi_9");
  assert.equal(p.customer_name, "Ana");
  assert.equal(p.customer_phone, "+52 624 111 2222");
  assert.equal(p.customer_email, "ana@example.com");
  assert.equal(p.booking_date, "2026-12-12");
  assert.equal(p.booking_time, "2–4 PM");
  assert.equal(p.location, "Villa Azul 3 (Cabo San Lucas)");
  assert.equal(p.total_amount, 145);
  assert.equal(p.tip_amount, 15);
  assert.equal(p.paid_amount, 130);
  assert.equal(p.stripe_url, "https://dashboard.stripe.com/test/payments/pi_9");
  assert.match(p.notes, /Order: 1 × Tequila Clase Azul Plata 750 ml/);
  assert.match(p.notes, /check ID/);
  assert.match(p.notes, /Gate code 1234/);
  assert.equal(quickTurnoPayload(session, lines, { ...env, TURNO_ORG_SLUG: "cod" }).org_slug, "cod");
  // Older sessions without the date fields fall back to the label.
  const old = quickTurnoPayload({ ...session, metadata: { delivery_time: "Sat · ASAP" } }, lines, env);
  assert.equal(old.booking_date, "");
  assert.equal(old.booking_time, "Sat · ASAP");
});

test("summary lists products only", () => {
  assert.equal(orderSummary(lines), "1 × Tequila Clase Azul Plata 750 ml");
  assert.ok(orderSummary(Array(100).fill(lines[0]), 50).length <= 50);
});

test("forward posts once with the secret header, and never throws", async () => {
  const calls: { url: string; init: RequestInit }[] = [];
  const ok = (async (url: string, init: RequestInit) => (calls.push({ url, init }), new Response("ok"))) as unknown as typeof fetch;
  assert.equal(await forwardToQuickTurno(session, lines, env, ok), true);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, env.TURNO_WEBHOOK_URL);
  assert.equal(calls[0].init.method, "POST");
  assert.equal((calls[0].init.headers as Record<string, string>)["x-webhook-secret"], "s3cret");
  assert.equal(JSON.parse(String(calls[0].init.body)).source, "caboondemand");

  assert.equal(await forwardToQuickTurno(session, lines, {}, ok), false);
  assert.equal(calls.length, 1); // not configured: nothing sent

  const down = (async () => new Response("no", { status: 502 })) as unknown as typeof fetch;
  assert.equal(await forwardToQuickTurno(session, lines, env, down), false);
  const boom = (async () => { throw new Error("network"); }) as unknown as typeof fetch;
  assert.equal(await forwardToQuickTurno(session, lines, env, boom), false);
});
