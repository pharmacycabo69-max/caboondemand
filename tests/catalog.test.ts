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
    if (p.image) assert.match(p.image, /^(https:\/\/|\/products\/\d+(-scene)?.webp$)/);
  }
});

test("no excluded (cigarettes & vapes) products", () => {
  assert.ok(!catalog.products.some((p: { categories: number[] }) => p.categories.includes(114)));
});

test("catalog holds no customer or order data", () => {
  const keys = new Set(catalog.products.flatMap((p: object) => Object.keys(p)));
  for (const k of ["email", "billing", "shipping", "customer", "orders"]) assert.ok(!keys.has(k));
});

test("every own-catalog product passes the Own Catalog Engine validation", async () => {
  const { validateProduct } = await import("../src/lib/own-catalog.ts");
  const cats = new Set<number>(catalog.categories.map((c: { id: number }) => c.id));
  const suppliers = new Set<string>(JSON.parse(readFileSync(new URL("../src/data/suppliers.json", import.meta.url), "utf8")).map((s: { id: string }) => s.id));
  const ids = new Set<number>();
  const slugs = new Set<string>();
  for (const p of ownCatalog) {
    const { errors } = validateProduct(p, cats, suppliers);
    assert.deepEqual(errors, [], `${p.sku}: ${errors.join("; ")}`);
    assert.ok(!ids.has(p.id) && !slugs.has(p.slug), `duplicate ${p.sku}`);
    ids.add(p.id);
    slugs.add(p.slug);
    if (p.image) {
      assert.match(p.image, /^\/photos\/products\/\d+(-scene)?.webp$/, `${p.sku}: images live under /photos/products`);
      assert.ok(!/deliverycabo/i.test(p.imageSource ?? ""), `${p.sku}: source-store image`);
    }
  }
});

test("no prescription-only medicines are sold online", () => {
  const rx = /amoxi|azitro|ciproflox|cefalex|clonazep|alprazol|diazep|tramadol|zolpidem|sildenaf|tadalaf|viagra|ozempic|semaglut|insulin|prednis|antibiot/i;
  assert.deepEqual(ownCatalog.filter((p: { name: string }) => rx.test(p.name)).map((p: { name: string }) => p.name), []);
});

test("retired and renamed legacy slugs never collide with live products", () => {
  const legacy = JSON.parse(readFileSync(new URL("../src/data/legacy-slugs.json", import.meta.url), "utf8"));
  const live = new Set(ownCatalog.map((p: { slug: string }) => p.slug));
  for (const s of legacy.retired) assert.ok(!live.has(s), `retired slug is live: ${s}`);
  for (const [from, to] of Object.entries(legacy.renamed)) {
    assert.ok(!live.has(from), `renamed slug is live: ${from}`);
    assert.ok(live.has(to as string), `redirect target missing: ${to}`);
  }
});
