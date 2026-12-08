import { test } from "node:test";
import assert from "node:assert/strict";
import { conciergePages, deliveryPages } from "../src/config/delivery-pages.ts";
import { esCopy } from "../src/config/delivery-pages-es.ts";

test("grocery, food, villa stocking and hotel delivery all have a page", () => {
  const slugs = deliveryPages.map((p) => p.slug);
  assert.ok(slugs.includes("grocery-delivery"));
  assert.ok(slugs.includes("hotel-delivery"));
  const concierge = conciergePages.map((p) => p.href);
  assert.ok(concierge.includes("/restaurants"));
  assert.ok(concierge.includes("/villa-stocking"));
});

test("every delivery page has Spanish copy with a unique slug", () => {
  const en = new Set<string>();
  const es = new Set<string>();
  for (const p of deliveryPages) {
    const copy = esCopy[p.slug];
    assert.ok(copy, `missing Spanish copy for ${p.slug}`);
    assert.ok(!en.has(p.slug) && !es.has(copy.slug), `duplicate slug ${p.slug}`);
    en.add(p.slug);
    es.add(copy.slug);
    assert.equal(copy.faqs.length, p.faqs.length, `${p.slug}: FAQ count differs between languages`);
    assert.equal(copy.items.length, p.items.length, `${p.slug}: item count differs between languages`);
  }
});

test("the first landing page for a department stays the department's own page", () => {
  const firstFor = (dept: string) => deliveryPages.find((p) => p.dept === dept)?.slug;
  assert.equal(firstFor("groceries"), "grocery-delivery");
});
