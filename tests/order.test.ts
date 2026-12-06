import { test } from "node:test";
import assert from "node:assert/strict";
import { validateOrder, whatsappOrderMessage, subtotalOf } from "../src/lib/order.ts";

const rules = { minimumOrderCents: 7500, alcoholMinAge: 18 };
const customer = { name: "Ana", phone: "+52 624 000 0000", address: "Villa Azul, Pedregal" };
const groceries = [{ id: 1, name: "Water", price: 4000, qty: 2, department: "groceries" }];
const liquor = [{ id: 2, name: "Tequila", price: 8000, qty: 1, department: "liquor" }];

test("valid grocery order passes", () => {
  assert.deepEqual(validateOrder(groceries, customer, rules), []);
});

test("minimum order is enforced", () => {
  const errs = validateOrder([{ ...groceries[0], qty: 1 }], customer, rules);
  assert.ok(errs.some((e) => e.includes("Minimum order")));
});

test("alcohol requires age confirmation", () => {
  assert.ok(validateOrder(liquor, customer, rules).some((e) => e.includes("18+")));
  assert.deepEqual(validateOrder(liquor, { ...customer, ageConfirmed: true }, rules), []);
});

test("required fields and bad quantities are rejected", () => {
  const errs = validateOrder([{ ...groceries[0], qty: 0 }], { name: "", phone: "12", address: "" }, rules);
  assert.equal(errs.length >= 4, true);
});

test("whatsapp message lists items and totals", () => {
  const msg = whatsappOrderMessage(groceries, customer, 500);
  assert.match(msg, /2 × Water — \$80\.00/);
  assert.match(msg, /Total: \$85\.00/);
  assert.match(msg, /Deliver to: Villa Azul/);
  assert.equal(subtotalOf(groceries), 8000);
});
