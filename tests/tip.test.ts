import { test } from "node:test";
import assert from "node:assert/strict";
import { tipCents, validateTip, whatsappOrderMessage } from "../src/lib/order.ts";

test("percent tips are computed on the subtotal", () => {
  assert.equal(tipCents({ kind: "percent", percent: 15 }, 10000), 1500);
  assert.equal(tipCents({ kind: "percent", percent: 10 }, 2599), 260);
  assert.equal(tipCents({ kind: "none" }, 10000), 0);
});

test("only offered percentages and sane custom amounts are accepted", () => {
  assert.equal(validateTip({ kind: "percent", percent: 20 }, 10000), null);
  assert.ok(validateTip({ kind: "percent", percent: 90 }, 10000));
  assert.equal(validateTip({ kind: "custom", cents: 500 }, 10000), null);
  assert.ok(validateTip({ kind: "custom", cents: -1 }, 10000));
  assert.ok(validateTip({ kind: "custom", cents: 10001 }, 10000));
  assert.ok(validateTip({ kind: "bogus" } as never, 10000));
});

test("whatsapp message includes tip and total", () => {
  const msg = whatsappOrderMessage(
    [{ id: 1, name: "Water", price: 5000, qty: 2 }],
    { name: "Ana", phone: "6240000000", address: "Villa" },
    0,
    { kind: "percent", percent: 15 },
  );
  assert.match(msg, /Tip \(15%\): \$15\.00/);
  assert.match(msg, /Total: \$115\.00/);
});
