import { test } from "node:test";
import assert from "node:assert/strict";
import { ownProducts } from "../src/config/own-products.ts";

test("every experience can be booked: description, price and an https deposit link", () => {
  const experiences = ownProducts.filter((p) => p.bookingUrl);
  assert.ok(experiences.length >= 9);
  for (const p of experiences) {
    assert.ok(p.description.length > 20, `${p.slug}: description`);
    assert.ok(Number.isInteger(p.price) && p.price > 0, `${p.slug}: price`);
    assert.match(p.bookingUrl!, /^https:\/\//, `${p.slug}: bookingUrl`);
    assert.match(p.image, /^(https:\/\/|\/)/, `${p.slug}: image`);
  }
});
