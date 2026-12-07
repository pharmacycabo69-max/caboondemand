import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const catalog = JSON.parse(readFileSync(new URL("../src/data/catalog.json", import.meta.url), "utf8"));

const ownCatalog = JSON.parse(readFileSync(new URL("../src/data/own-catalog.json", import.meta.url), "utf8"));

test("catalog keeps the category tree and no source-store products", () => {
  assert.ok(catalog.categories.length > 0);
  assert.equal(catalog.products.length, 0);
  assert.notEqual(catalog.source, "https://deliverycabo.com");
});

test("own catalog never references deliverycabo.com", () => {
  assert.ok(!/deliverycabo/i.test(JSON.stringify(ownCatalog)));
  assert.ok(!/deliverycabo/i.test(JSON.stringify(catalog)));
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
