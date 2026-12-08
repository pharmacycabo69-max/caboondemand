import { test } from "node:test";
import assert from "node:assert/strict";
import { editDistance, searchTerms } from "../src/lib/search-text.ts";

const flat = (q: string) => searchTerms(q).map((alts) => alts.join("|"));

test("joining words are ignored and Spanish words map to the English catalog", () => {
  assert.deepEqual(searchTerms("papel de baño").length, 2);
  assert.ok(flat("papel de baño")[1].includes("toilet"));
  assert.ok(flat("leche de almendra").join(" ").includes("almond"));
  assert.ok(flat("hangover")[0].includes("electrolyte"));
});

test("plurals reach the singular form and its synonyms", () => {
  assert.ok(flat("aguacates")[0].includes("avocado"));
  assert.ok(flat("limones")[0].includes("lime"));
  assert.ok(flat("pañales")[0].includes("diaper"));
});

test("edit distance tolerates typos and stops early", () => {
  assert.equal(editDistance("tequlia", "tequila", 2), 2);
  assert.equal(editDistance("vodak", "vodka", 2), 2);
  assert.equal(editDistance("mezcal", "mezcal", 1), 0);
  assert.equal(editDistance("tequila", "chardonnay", 2), 3);
});
