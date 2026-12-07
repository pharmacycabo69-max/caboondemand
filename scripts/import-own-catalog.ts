// Own Catalog Engine V1 — importer.
//
//   npm run catalog:import -- products.csv            # preview only (nothing is written)
//   npm run catalog:import -- products.json --apply   # validate, merge and write
//
// Input: CSV (header row with the field names of OwnCatalogProduct, see
// docs/catalog/own-catalog-template.csv) or JSON (an array of products). Excel: save the
// sheet as CSV UTF-8 first. Prices and costs may be given in dollars ("12.50"); they are
// stored in cents.
//
// Rules: every product needs an approved supplier from src/data/suppliers.json, a known
// category, our own retail price above cost, and image rights. Rows are de-duplicated by
// id, sku, slug and gtin. Existing products are updated in place (price history is kept in
// src/data/price-history.json). Nothing from deliverycabo.com is accepted.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { validateProduct, grossMargin, type OwnCatalogProduct } from "../src/lib/own-catalog.ts";

const root = new URL("../", import.meta.url);
const file = (p: string) => new URL(p, root);
const args = process.argv.slice(2);
const input = args.find((a) => !a.startsWith("--"));
const apply = args.includes("--apply");
if (!input) {
  console.error("Usage: npm run catalog:import -- <file.csv|file.json> [--apply]");
  process.exit(1);
}

function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); cell = "";
      if (row.some((v) => v.trim() !== "")) rows.push(row);
      row = [];
    } else cell += c;
  }
  row.push(cell);
  if (row.some((v) => v.trim() !== "")) rows.push(row);
  const [header, ...body] = rows;
  const keys = header.map((h) => h.trim().replace(/^﻿/, ""));
  return body.map((r) => Object.fromEntries(keys.map((k, i) => [k, (r[i] ?? "").trim()])));
}

const cents = (v: unknown) => {
  if (typeof v === "number") return Number.isInteger(v) ? v : Math.round(v * 100);
  const s = String(v ?? "").replace(/[$,\s]/g, "");
  if (!s) return undefined;
  return s.includes(".") ? Math.round(Number(s) * 100) : Number(s);
};

function normalize(r: Record<string, unknown>): Partial<OwnCatalogProduct> {
  const str = (k: string) => (r[k] === undefined || r[k] === "" ? undefined : String(r[k]));
  return {
    id: r.id === undefined || r.id === "" ? undefined : Number(r.id),
    sku: str("sku"),
    gtin: str("gtin"),
    brand: str("brand"),
    name: str("name"),
    slug: str("slug"),
    category: r.category === undefined || r.category === "" ? undefined : Number(r.category),
    description: str("description"),
    ingredients: str("ingredients"),
    presentation: str("presentation"),
    size: str("size"),
    unit: str("unit"),
    supplier: str("supplier"),
    supplierProductId: str("supplierProductId"),
    supplierCost: cents(r.supplierCost),
    retailPrice: cents(r.retailPrice),
    priceBasis: str("priceBasis") as OwnCatalogProduct["priceBasis"],
    currency: (str("currency") ?? "USD") as "USD",
    taxClass: str("taxClass"),
    image: str("image"),
    imageSource: str("imageSource"),
    imageRights: (str("imageRights") ?? "none") as OwnCatalogProduct["imageRights"],
    verifiedAt: str("verifiedAt"),
    status: (str("status") ?? "draft") as OwnCatalogProduct["status"],
  };
}

const raw = readFileSync(input, "utf8");
const rows: Record<string, unknown>[] = input.toLowerCase().endsWith(".json") ? JSON.parse(raw) : parseCsv(raw);
if (/deliverycabo/i.test(raw)) {
  console.error("✖ The file references deliverycabo.com. Competitor data cannot be imported.");
  process.exit(1);
}

const categories = new Set<number>(JSON.parse(readFileSync(file("src/data/catalog.json"), "utf8")).categories.map((c: { id: number }) => c.id));
const suppliers = JSON.parse(readFileSync(file("src/data/suppliers.json"), "utf8")) as { id: string; status: string }[];
const approvedSuppliers = new Set(suppliers.filter((s) => s.status === "approved").map((s) => s.id));
const current = JSON.parse(readFileSync(file("src/data/own-catalog.json"), "utf8")) as OwnCatalogProduct[];

const seen = { id: new Set<number>(), sku: new Set<string>(), slug: new Set<string>(), gtin: new Set<string>() };
const accepted: OwnCatalogProduct[] = [];
let errorCount = 0;
let warningCount = 0;

rows.forEach((row, i) => {
  const p = normalize(row);
  const { errors, warnings } = validateProduct(p, categories, approvedSuppliers);
  const dupes = [
    p.id !== undefined && seen.id.has(p.id) && `duplicate id ${p.id}`,
    p.sku && seen.sku.has(p.sku) && `duplicate sku ${p.sku}`,
    p.slug && seen.slug.has(p.slug) && `duplicate slug ${p.slug}`,
    p.gtin && seen.gtin.has(p.gtin) && `duplicate gtin ${p.gtin}`,
  ].filter(Boolean) as string[];
  errors.push(...dupes);
  // A slug or sku already used by a different product in the live catalog is a conflict.
  const clash = current.find((c) => c.id !== p.id && (c.slug === p.slug || c.sku === p.sku));
  if (clash) errors.push(`slug/sku already used by product ${clash.id}`);

  const label = `row ${i + 2} ${p.sku ?? ""} ${p.name ?? ""}`.trim();
  if (errors.length) {
    errorCount++;
    console.log(`✖ ${label}\n    ${errors.join("\n    ")}`);
    return;
  }
  if (warnings.length) {
    warningCount++;
    console.log(`! ${label}\n    ${warnings.join("\n    ")}`);
  }
  const ok = p as OwnCatalogProduct;
  if (ok.id !== undefined) seen.id.add(ok.id);
  seen.sku.add(ok.sku);
  seen.slug.add(ok.slug);
  if (ok.gtin) seen.gtin.add(ok.gtin);
  accepted.push(ok);
});

// Preview
const byId = new Map(current.map((p) => [p.id, p]));
const created = accepted.filter((p) => !byId.has(p.id));
const updated = accepted.filter((p) => byId.has(p.id));
const priceChanges = updated.filter((p) => byId.get(p.id)!.retailPrice !== p.retailPrice);
console.log(`\nRows: ${rows.length} · valid: ${accepted.length} · errors: ${errorCount} · warnings: ${warningCount}`);
console.log(`New: ${created.length} · updated: ${updated.length} · price changes: ${priceChanges.length}`);
for (const p of priceChanges) {
  const before = byId.get(p.id)!.retailPrice;
  console.log(`  ${p.sku}: $${(before / 100).toFixed(2)} → $${(p.retailPrice / 100).toFixed(2)} (margin ${(grossMargin(p) * 100).toFixed(1)}%)`);
}

if (!apply) {
  console.log("\nPreview only. Run again with --apply to write src/data/own-catalog.json.");
  process.exit(errorCount ? 1 : 0);
}
if (errorCount) {
  console.error("\n✖ Fix the errors above before applying. Nothing was written.");
  process.exit(1);
}

const merged = [...current.filter((p) => !accepted.some((a) => a.id === p.id)), ...accepted].sort((a, b) => a.id - b.id);
writeFileSync(file("src/data/own-catalog.json"), JSON.stringify(merged, null, 1) + "\n");

const historyFile = file("src/data/price-history.json");
const history = existsSync(historyFile) ? JSON.parse(readFileSync(historyFile, "utf8")) : [];
const at = new Date().toISOString();
for (const p of [...created, ...priceChanges]) {
  history.push({ at, id: p.id, sku: p.sku, from: byId.get(p.id)?.retailPrice ?? null, to: p.retailPrice, cost: p.supplierCost });
}
writeFileSync(historyFile, JSON.stringify(history, null, 1) + "\n");
console.log(`\n✔ Wrote ${merged.length} products to src/data/own-catalog.json and ${created.length + priceChanges.length} price-history entries.`);
