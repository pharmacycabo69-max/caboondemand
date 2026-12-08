import { test } from "node:test";
import assert from "node:assert/strict";
import { fitDescription, pageTitle, productTitle, MAX_TITLE } from "../src/lib/seo-text.ts";

const full = (t: string | { absolute: string }) => (typeof t === "string" ? `${t} | Cabo On Demand` : t.absolute);

test("short titles keep the brand", () => {
  assert.equal(pageTitle("Villa Stocking in Cabo"), "Villa Stocking in Cabo");
});

test("long titles drop the brand, then shorter variants", () => {
  assert.deepEqual(pageTitle("Alcohol Delivery in Cabo | Tequila, Beer & Wine to Your Villa"), { absolute: "Alcohol Delivery in Cabo | Tequila, Beer & Wine to Your Villa" });
  const t = productTitle("Kirkland Signature Cúrcuma 1000 mg with Black Pepper 240 Capsules");
  assert.ok(full(t).length <= MAX_TITLE, full(t));
  assert.ok(full(t).startsWith("Kirkland Signature Cúrcuma"));
});

test("every product title fits", () => {
  for (const name of ["Tequila Clase Azul Plata 750 ml", "Red Wine Borgogno Bompe Barbera D Alba Doc 750 ml", "x".repeat(120)]) {
    assert.ok(full(productTitle(name)).length <= MAX_TITLE, name);
    assert.ok(full(productTitle(name, true)).length <= MAX_TITLE, name);
  }
  assert.equal(full(productTitle("Tequila Clase Azul Plata 750 ml")), "Tequila Clase Azul Plata 750 ml delivery in Cabo | Cabo On Demand");
});

test("descriptions fit at a sentence or word boundary", () => {
  const short = "Fresh produce delivered.";
  assert.equal(fitDescription(short), short);
  const long = "A private photo session on the beach in Los Cabos with two horses and a professional photographer. 1 hour with 30 photos ($1,099), 1.5 hours ($1,595) or 2 hours at sunset with 100 photos ($2,145).";
  const d = fitDescription(long);
  assert.ok(d.length <= 160);
  assert.ok(d.endsWith("photographer."), d);
  const words = fitDescription("word ".repeat(60));
  assert.ok(words.length <= 160 && words.endsWith("word…"), words);
});
