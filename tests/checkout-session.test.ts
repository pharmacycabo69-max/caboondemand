import { test } from "node:test";
import assert from "node:assert/strict";
import { checkoutSessionForm, type SessionInput } from "../src/lib/checkout-session.ts";

const base: SessionInput = {
  lines: [
    { id: 803992, name: "Tequila Don Julio Blanco 700 ml", price: 6533, qty: 2, department: "liquor" },
    { id: 870100, name: "Bag of ice", price: 450, qty: 3, department: "home" },
  ],
  imageOf: (id) => (id === 803992 ? "/photos/products/803992.webp" : null),
  customer: {
    name: "Test Guest", phone: "+52 624 000 0000", email: "guest@example.com", address: "Villa 1, Pedregal", zone: "Cabo San Lucas",
    deliveryDate: "2026-12-10", deliverySlot: "asap", deliveryTime: "Today, ASAP", ageConfirmed: true,
  },
  deliveryFee: 900,
  tipAmount: 1500,
  origin: "https://www.caboondemand.com",
  currency: "usd",
};

test("products, delivery fee and tip become consecutive line items in cents", () => {
  const f = checkoutSessionForm(base);
  assert.equal(f.get("mode"), "payment");
  assert.equal(f.get("line_items[0][price_data][unit_amount]"), "6533");
  assert.equal(f.get("line_items[0][quantity]"), "2");
  assert.equal(f.get("line_items[0][price_data][product_data][metadata][catalog_id]"), "803992");
  assert.equal(f.get("line_items[0][price_data][product_data][images][0]"), "https://www.caboondemand.com/photos/products/803992.webp");
  assert.equal(f.get("line_items[1][price_data][product_data][images][0]"), null);
  assert.equal(f.get("line_items[2][price_data][product_data][name]"), "Delivery · Cabo San Lucas");
  assert.equal(f.get("line_items[2][price_data][unit_amount]"), "900");
  assert.equal(f.get("line_items[3][price_data][product_data][name]"), "Tip for the delivery team");
  assert.equal(f.get("line_items[3][price_data][unit_amount]"), "1500");
  assert.equal(f.get("line_items[4][quantity]"), null);
  assert.equal(f.get("success_url"), "https://www.caboondemand.com/checkout/success?session_id={CHECKOUT_SESSION_ID}");
  assert.equal(f.get("customer_email"), "guest@example.com");
  // Inline prices only: no Stripe Price IDs are sent.
  assert.ok(![...f.keys()].some((k) => /\[price\]$/.test(k)));
});

test("free delivery and no tip add no extra lines", () => {
  const f = checkoutSessionForm({ ...base, deliveryFee: 0, tipAmount: 0 });
  assert.equal(f.get("line_items[2][quantity]"), null);
  assert.equal(f.get("metadata[site]"), "caboondemand");
  assert.equal(f.get("metadata[delivery_fee]"), "FREE");
  assert.equal(f.get("metadata[tip_cents]"), null);
});

test("metadata stays within Stripe's 500-character limit", () => {
  const long = "x".repeat(450);
  const f = checkoutSessionForm({ ...base, customer: { ...base.customer, address: long, zone: "z".repeat(60), notes: long } });
  for (const [k, v] of f) if (k.startsWith("metadata[")) assert.ok(v.length <= 500, `${k} is ${v.length} chars`);
});

test("non-integer or zero amounts are refused instead of sent to Stripe", () => {
  assert.throws(() => checkoutSessionForm({ ...base, lines: [{ ...base.lines[0], price: 12.5 }] }));
  assert.throws(() => checkoutSessionForm({ ...base, lines: [{ ...base.lines[0], price: 0 }] }));
});
