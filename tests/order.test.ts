import { test } from "node:test";
import assert from "node:assert/strict";
import {
  validateOrder,
  whatsappOrderMessage,
  subtotalOf,
  deliveryFeeFor,
  availableSlots,
  validateSchedule,
  scheduleLabel,
  caboNow,
} from "../src/lib/order.ts";

const fees = { deliveryFeeCents: 2500, freeDeliveryFromCents: 20000 };
const hours = { openMinutes: 480, closeMinutes: 1320, maxDaysAhead: 90 };
// 2026-12-06 in Cabo (UTC-7): 10:00 = 17:00Z, 21:00 = 04:00Z next day.
const at = (iso: string) => new Date(iso);

test("delivery fee applies below the free-delivery threshold only", () => {
  assert.equal(deliveryFeeFor(7500, fees), 2500);
  assert.equal(deliveryFeeFor(19999, fees), 2500);
  assert.equal(deliveryFeeFor(20000, fees), 0);
  assert.equal(deliveryFeeFor(5000, { deliveryFeeCents: 0, freeDeliveryFromCents: 0 }), 0);
});

test("cabo time is UTC-7", () => {
  assert.deepEqual(caboNow(at("2026-12-07T04:30:00Z")), { date: "2026-12-06", minutes: 21 * 60 + 30 });
});

test("today offers ASAP and the windows that are still bookable", () => {
  const slots = availableSlots("2026-12-06", hours, at("2026-12-06T17:00:00Z")); // 10:00
  assert.equal(slots[0], "asap");
  assert.ok(slots.includes("10-12"));
  assert.ok(!slots.includes("08-10"));
  assert.ok(slots.includes("20-22"));
});

test("late in the evening there is no ASAP and no window today", () => {
  assert.deepEqual(availableSlots("2026-12-06", hours, at("2026-12-07T04:00:00Z")), []); // 21:00
});

test("future dates get every window, past and too-far dates get none", () => {
  const now = at("2026-12-06T17:00:00Z");
  assert.deepEqual(availableSlots("2026-12-20", hours, now), ["08-10", "10-12", "12-14", "14-16", "16-18", "18-20", "20-22"]);
  assert.deepEqual(availableSlots("2026-12-05", hours, now), []);
  assert.deepEqual(availableSlots("2027-06-01", hours, now), []);
  assert.equal(validateSchedule("2026-12-20", "asap", hours, now) !== null, true);
  assert.equal(validateSchedule("2026-12-20", "14-16", hours, now), null);
  assert.equal(validateSchedule(undefined, "14-16", hours, now) !== null, true);
});

test("schedule labels read naturally", () => {
  assert.equal(scheduleLabel("2026-12-12", "14-16"), "Sat, Dec 12 · 2–4 PM");
  assert.equal(scheduleLabel("2026-12-12", "10-12"), "Sat, Dec 12 · 10 AM–12 PM");
  assert.match(scheduleLabel("2026-12-06", "asap"), /Sun, Dec 6 · As soon as possible/);
});

test("delivery area is required when zones are configured", () => {
  const zoned = { minimumOrderCents: 7500, alcoholMinAge: 18, zones: ["Cabo San Lucas"] };
  const c = { name: "Ana", phone: "+52 624 000 0000", address: "Villa Azul" };
  assert.ok(validateOrder([{ id: 1, name: "Water", price: 8000, qty: 1 }], c, zoned).some((e) => e.includes("delivery area")));
  assert.deepEqual(validateOrder([{ id: 1, name: "Water", price: 8000, qty: 1 }], { ...c, zone: "Cabo San Lucas" }, zoned), []);
});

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
