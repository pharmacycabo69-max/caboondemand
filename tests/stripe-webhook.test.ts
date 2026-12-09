import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { verifyStripeSignature, orderEmail, isOwnSession, SITE_TAG } from "../src/lib/stripe-webhook.ts";

const secret = "whsec_test";
const payload = JSON.stringify({ id: "evt_1", type: "checkout.session.completed" });
const now = 1_800_000_000;
const sign = (t: number, body = payload, s = secret) =>
  `t=${t},v1=${createHmac("sha256", s).update(`${t}.${body}`).digest("hex")}`;

test("accepts a valid Stripe signature", () => {
  assert.equal(verifyStripeSignature(payload, sign(now), secret, 300, now), true);
});

test("rejects tampered body, wrong secret, old timestamp and missing header", () => {
  assert.equal(verifyStripeSignature(payload + " ", sign(now), secret, 300, now), false);
  assert.equal(verifyStripeSignature(payload, sign(now, payload, "whsec_other"), secret, 300, now), false);
  assert.equal(verifyStripeSignature(payload, sign(now - 600), secret, 300, now), false);
  assert.equal(verifyStripeSignature(payload, null, secret, 300, now), false);
  assert.equal(verifyStripeSignature(payload, "t=abc,v1=zz", secret, 300, now), false);
});

test("accepts when any of several v1 signatures matches", () => {
  const header = `t=${now},v1=deadbeef,${sign(now).split(",")[1]}`;
  assert.equal(verifyStripeSignature(payload, header, secret, 300, now), true);
});

test("order email lists items, total, customer and escapes HTML", () => {
  const { subject, text, html } = orderEmail(
    {
      id: "cs_test_1",
      livemode: false,
      amount_total: 12500,
      currency: "usd",
      payment_intent: "pi_1",
      customer_details: { email: "guest@example.com" },
      metadata: {
        customer_name: "Ana <b>",
        customer_phone: "+52 624 000 0000",
        delivery_address: "Villa Azul, Pedregal",
        notes: "Gate code 1234",
      },
    },
    [{ description: "Tequila", quantity: 2, amount_total: 12500 }],
  );
  assert.match(subject, /^\[TEST\] New paid order \$125\.00/);
  assert.match(text, /2 × Tequila — \$125\.00/);
  assert.match(text, /Deliver to: Villa Azul, Pedregal/);
  assert.match(text, /wa\.me\/526240000000/);
  assert.match(text, /dashboard\.stripe\.com\/test\/payments\/pi_1/);
  assert.ok(html.includes("Ana &lt;b&gt;"));
  assert.ok(!html.includes("<b>"));
});

test("only sessions created by this site count as orders (shared Stripe account)", () => {
  const base = { id: "cs_1", livemode: true, amount_total: 100, currency: "usd" };
  assert.equal(isOwnSession({ ...base, metadata: { site: SITE_TAG } }), true);
  assert.equal(isOwnSession({ ...base, metadata: { site: "rmc" }, success_url: "https://www.caboondemand.com/x" }), false);
  // Sessions created before the tag: decided by where they return to.
  assert.equal(isOwnSession({ ...base, success_url: "https://www.caboondemand.com/checkout/success?session_id={CHECKOUT_SESSION_ID}" }), true);
  assert.equal(isOwnSession({ ...base, success_url: "https://caboondemand.com/checkout/success" }), true);
  assert.equal(isOwnSession({ ...base, success_url: "https://another-brand.com/thanks" }), false);
  assert.equal(isOwnSession({ ...base, success_url: "https://caboondemand.com.evil.example/x" }), false);
  assert.equal(isOwnSession({ ...base }), false);
});
