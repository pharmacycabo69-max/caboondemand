import { test } from "node:test";
import assert from "node:assert/strict";
import { checkAdminAuth, safeEqual } from "../src/lib/admin/auth.ts";
import { configStatus, stripeMode } from "../src/lib/admin/config-status.ts";
import { orderFromStripeSession, stripeOrderSource } from "../src/lib/admin/stripe-orders.ts";

const basic = (u: string, p: string) => `Basic ${btoa(`${u}:${p}`)}`;
const PASS = "a-long-admin-password";

test("admin is off without both env vars or with a short password", () => {
  assert.equal(checkAdminAuth(basic("x", PASS), undefined, PASS), "disabled");
  assert.equal(checkAdminAuth(basic("x", PASS), "x", undefined), "disabled");
  assert.equal(checkAdminAuth(basic("x", "short"), "x", "short"), "disabled");
});

test("admin auth accepts only the exact user and password", () => {
  assert.equal(checkAdminAuth(basic("owner", PASS), "owner", PASS), "ok");
  assert.equal(checkAdminAuth(basic("owner", PASS + "x"), "owner", PASS), "denied");
  assert.equal(checkAdminAuth(basic("other", PASS), "owner", PASS), "denied");
  assert.equal(checkAdminAuth(null, "owner", PASS), "denied");
  assert.equal(checkAdminAuth("Basic !!!", "owner", PASS), "denied");
  assert.equal(checkAdminAuth("Bearer abc", "owner", PASS), "denied");
  // Passwords may contain colons.
  assert.equal(checkAdminAuth(basic("owner", "pa:ss:word-12345"), "owner", "pa:ss:word-12345"), "ok");
});

test("safeEqual", () => {
  assert.ok(safeEqual("abc", "abc"));
  assert.ok(!safeEqual("abc", "abd"));
  assert.ok(!safeEqual("abc", "abcd"));
  assert.ok(!safeEqual("", "a"));
  assert.ok(safeEqual("", ""));
});

test("config status never returns secret values", () => {
  const env = {
    STRIPE_SECRET_KEY: "sk_live_SECRETVALUE",
    STRIPE_WEBHOOK_SECRET: "whsec_SECRETVALUE",
    RESEND_API_KEY: "re_SECRETVALUE",
    ORDER_EMAIL_TO: "owner@example.com",
  };
  const out = JSON.stringify(configStatus(env));
  assert.ok(!out.includes("SECRETVALUE"));
  assert.ok(!out.includes("owner@example.com"));
  assert.equal(stripeMode(env.STRIPE_SECRET_KEY), "live");
  assert.equal(stripeMode("sk_test_x"), "test");
  assert.equal(stripeMode(undefined), "missing");
  const card = configStatus(env).find((c) => c.name === "Card checkout");
  assert.equal(card?.ok, false); // live key without STRIPE_ALLOW_LIVE
  assert.equal(configStatus({ ...env, STRIPE_ALLOW_LIVE: "true" }).find((c) => c.name === "Card checkout")?.ok, true);
});

const session = {
  id: "cs_test_1",
  created: 1765000000,
  livemode: false,
  payment_status: "paid",
  amount_total: 12345,
  currency: "usd",
  payment_intent: "pi_1",
  customer_details: { email: "a@b.co", phone: "+1 555", name: "Stripe Name" },
  metadata: { customer_name: "Ana", customer_phone: "+52 624 123 4567", delivery_address: "Villa 1 (Cabo San Lucas)", delivery_time: "Sat · 2–4 PM", delivery_fee: "FREE", age_confirmed: "yes" },
  line_items: { data: [{ description: "Tequila", quantity: 2, amount_total: 10000 }] },
};

test("maps a Stripe session to an order", () => {
  const o = orderFromStripeSession(session);
  assert.equal(o.tenant, "caboondemand");
  assert.equal(o.customer.name, "Ana");
  assert.equal(o.customer.phone, "+52 624 123 4567");
  assert.equal(o.delivery.address, "Villa 1 (Cabo San Lucas)");
  assert.equal(o.ageConfirmed, true);
  assert.equal(o.paymentStatus, "paid");
  assert.equal(o.paymentUrl, "https://dashboard.stripe.com/test/payments/pi_1");
  assert.deepEqual(o.items, [{ description: "Tequila", quantity: 2, amountCents: 10000 }]);
  assert.equal(o.createdAt, new Date(1765000000 * 1000).toISOString());
  const bare = orderFromStripeSession({ id: "cs_2", created: 1, livemode: true });
  assert.equal(bare.paymentStatus, "unpaid");
  assert.deepEqual(bare.items, []);
  assert.equal(bare.paymentUrl, "");
  assert.equal(orderFromStripeSession({ ...session, metadata: { age_confirmed: "n/a" } }).ageConfirmed, false);
});

test("Stripe order source only reads, and pages with starting_after", async () => {
  const calls: { url: string; init?: RequestInit }[] = [];
  const fake = (async (url: string, init?: RequestInit) => {
    calls.push({ url, init });
    return new Response(JSON.stringify({ data: [session, { ...session, id: "cs_test_2" }], has_more: true }), { status: 200 });
  }) as unknown as typeof fetch;
  const page = await stripeOrderSource("sk_test_x", fake).listOrders({ limit: 500, after: "cs_prev" });
  assert.equal(page.orders.length, 2);
  assert.equal(page.nextCursor, "cs_test_2");
  const u = new URL(calls[0].url);
  assert.equal(u.pathname, "/v1/checkout/sessions");
  assert.equal(u.searchParams.get("limit"), "100");
  assert.equal(u.searchParams.get("starting_after"), "cs_prev");
  assert.equal(u.searchParams.get("status"), "complete");
  assert.equal(calls[0].init?.method ?? "GET", "GET");
});

test("Stripe order source surfaces API errors", async () => {
  const fake = (async () => new Response(JSON.stringify({ error: { message: "Invalid API Key" } }), { status: 401 })) as unknown as typeof fetch;
  await assert.rejects(stripeOrderSource("sk_test_x", fake).listOrders({ limit: 10 }), /Invalid API Key/);
});
