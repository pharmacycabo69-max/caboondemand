import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const catalog = JSON.parse(readFileSync(new URL("../src/data/catalog.json", import.meta.url), "utf8"));

test("catalog has products and categories", () => {
  assert.ok(catalog.products.length > 0);
  assert.ok(catalog.categories.length > 0);
});

test("products have unique slugs, integer cent prices and https images", () => {
  const slugs = new Set();
  for (const p of catalog.products) {
    assert.ok(!slugs.has(p.slug), `duplicate slug ${p.slug}`);
    slugs.add(p.slug);
    assert.ok(Number.isInteger(p.price) && p.price >= 0, `bad price ${p.slug}`);
    if (p.image) assert.match(p.image, /^(https:\/\/|\/products\/\d+\.webp$)/);
  }
});

test("no excluded (cigarettes & vapes) products", () => {
  assert.ok(!catalog.products.some((p: { categories: number[] }) => p.categories.includes(114)));
});

test("catalog holds no customer or order data", () => {
  const keys = new Set(catalog.products.flatMap((p: object) => Object.keys(p)));
  for (const k of ["email", "billing", "shipping", "customer", "orders"]) assert.ok(!keys.has(k));
});
