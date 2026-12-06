// Pulls the PUBLIC catalog (products, categories, image URLs) from the
// WooCommerce Store API of deliverycabo.com and writes src/data/catalog.json.
// Only public catalog data is read: no orders, customers or credentials.
//
//   npm run sync:catalog
//
// If the source can't be reached, the existing catalog.json is kept and the
// script exits 0 so builds don't break (pass --strict to fail instead).
import { writeFile } from "node:fs/promises";

const SOURCE = process.env.CATALOG_SOURCE_URL || "https://deliverycabo.com";
const OUT = new URL("../src/data/catalog.json", import.meta.url);
const STRICT = process.argv.includes("--strict");
// Categories never imported (age-restricted / regulated in Mexico).
const EXCLUDED_CATEGORIES = new Set([114]); // Cigarettes & Vapes

const entities = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
function decode(s = "") {
  return s
    .replace(/<[^>]*>/g, " ")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => entities[n.toLowerCase()] ?? m)
    .replace(/\s+/g, " ")
    .trim();
}

async function getJson(path) {
  const res = await fetch(SOURCE + path, { headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`${res.status} ${path}`);
  return { data: await res.json(), totalPages: Number(res.headers.get("x-wp-totalpages") || 1) };
}

async function getAll(path) {
  const first = await getJson(`${path}${path.includes("?") ? "&" : "?"}per_page=100&page=1`);
  const items = [...first.data];
  for (let page = 2; page <= first.totalPages; page += 6) {
    const batch = await Promise.all(
      Array.from({ length: Math.min(6, first.totalPages - page + 1) }, (_, i) =>
        getJson(`${path}${path.includes("?") ? "&" : "?"}per_page=100&page=${page + i}`).then((r) => r.data),
      ),
    );
    batch.forEach((b) => items.push(...b));
  }
  return items;
}

function toCents(price, minor = 2) {
  return Math.round((Number(price) / 10 ** minor) * 100);
}

async function main() {
  const [rawCats, rawProducts] = await Promise.all([
    getAll("/wp-json/wc/store/v1/products/categories"),
    getAll("/wp-json/wc/store/v1/products"),
  ]);

  const categories = rawCats
    .filter((c) => !EXCLUDED_CATEGORIES.has(c.id))
    .map((c) => ({ id: c.id, name: decode(c.name), slug: c.slug, parent: c.parent, count: c.count }));

  const products = rawProducts
    .filter((p) => !p.categories.some((c) => EXCLUDED_CATEGORIES.has(c.id)))
    .map((p) => {
      const minor = p.prices.currency_minor_unit ?? 2;
      const price = toCents(p.prices.price, minor);
      return {
        id: p.id,
        name: decode(p.name),
        slug: p.slug,
        price,
        regularPrice: Math.max(price, toCents(p.prices.regular_price, minor)),
        categories: p.categories.map((c) => c.id),
        image: p.images[0]?.src ?? null,
        type: p.type,
        inStock: Boolean(p.is_in_stock),
        description: decode(p.short_description).slice(0, 400) || undefined,
      };
    });

  const catalog = { generatedAt: new Date().toISOString(), source: SOURCE, categories, products };
  await writeFile(OUT, JSON.stringify(catalog));
  console.log(`catalog: ${products.length} products, ${categories.length} categories`);
}

main().catch((err) => {
  console.warn(`sync-catalog: could not refresh catalog (${err.message}); keeping existing catalog.json`);
  if (STRICT) process.exit(1);
});
