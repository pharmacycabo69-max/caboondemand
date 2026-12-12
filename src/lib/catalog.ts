import "server-only";
import raw from "@/data/catalog.json";
import ownCatalogRaw from "@/data/own-catalog.json";
import { isSellable, isVisible, type OwnCatalogProduct } from "@/lib/own-catalog";
import { departments, store, type DepartmentSlug } from "@/config/store";
import { editDistance, normalize, searchTerms, STOPWORDS, SYNONYMS } from "./search-text";
import { ownCategories, ownProducts } from "@/config/own-products";
import { deliveryPageForDept } from "@/config/delivery-pages";

export type Category = { id: number; name: string; slug: string; parent: number; count: number };

export type Product = {
  id: number;
  name: string;
  slug: string;
  price: number; // cents
  regularPrice: number; // cents
  categories: number[];
  // Our own (or licensed) photo, or null: products without one render the ProductArt card.
  image: string | null;
  /** Attribution for openly licensed photos (CC BY-SA): link to the original. */
  imageCredit?: { label: string; url: string };
  type: string;
  inStock: boolean;
  description?: string;
  bookingUrl?: string; // own experiences: deposit / booking page
  department: DepartmentSlug;
  purchasable: boolean;
};

type RawCatalog = {
  generatedAt: string;
  source: string;
  categories: Category[];
  products: Omit<Product, "department" | "purchasable">[];
};

const synced = raw as RawCatalog;

// Own Catalog Engine products (scripts/import-own-catalog.ts). Only visible statuses reach the
// site; retailPrice is already our final price (no markup applied here).
const ownCatalog = (ownCatalogRaw as OwnCatalogProduct[]).filter((p) => isVisible(p.status));

/** Applies store.priceMarkup; $100+ prices round to whole dollars, smaller ones to cents. */
export function markup(cents: number, factor = store.priceMarkup): number {
  if (!cents) return cents;
  const raised = cents * factor;
  return raised >= 10000 ? Math.round(raised / 100) * 100 : Math.round(raised);
}
/** Store markup times any extra category markup (tequila, wine) that applies to the product. */
const syncedParent = new Map(synced.categories.map((c) => [c.id, c.parent]));
function markupFactor(p: { name: string; categories: number[] }): number {
  const inTree = (id: number, roots: number[]) => {
    for (let cur: number | undefined = id; cur; cur = syncedParent.get(cur)) if (roots.includes(cur)) return true;
    return false;
  };
  let factor = store.priceMarkup;
  for (const rule of store.categoryMarkups) {
    if (rule.exclude?.test(p.name)) continue;
    if (p.categories.some((id) => inTree(id, rule.roots))) factor *= rule.factor;
  }
  return factor;
}

// Own products (own-products.ts) get the store markup; own-catalog products use their own
// retail price. Own products go first; without categories they fall into "home" (Villa Essentials).
const data: RawCatalog = {
  ...synced,
  categories: [...synced.categories, ...ownCategories],
  products: [
    ...ownProducts.map((p) => ({ ...p, categories: p.categories ?? [], type: "simple", price: markup(p.price), regularPrice: markup(p.regularPrice) })),
    ...ownCatalog.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      price: p.retailPrice,
      regularPrice: p.retailPrice,
      categories: [p.category],
      image: p.image ?? null,
      ...(p.image && p.imageRights === "open_license" && p.imageSource
        ? { imageCredit: { label: p.imageCredit ?? "Photo: Open Food Facts contributors, CC BY-SA", url: p.imageSource } }
        : {}),
      type: "simple",
      inStock: isSellable(p.status),
      description: p.description,
    })),
    // Legacy synced products (none since the catalog was made independent): kept for the
    // markup rules only, so a future authorized feed can reuse them.
    ...synced.products.map((p) => {
      const f = markupFactor(p);
      return { ...p, price: markup(p.price, f), regularPrice: markup(p.regularPrice, f) };
    }),
  ],
};

export const categories: Category[] = data.categories;
const categoryById = new Map(categories.map((c) => [c.id, c]));

function ancestors(id: number): number[] {
  const out: number[] = [];
  let current = categoryById.get(id);
  const seen = new Set<number>();
  while (current && !seen.has(current.id)) {
    seen.add(current.id);
    out.push(current.id);
    current = current.parent ? categoryById.get(current.parent) : undefined;
  }
  return out.length ? out : [id];
}

const departmentOfRoot = new Map(departments.flatMap((d) => d.roots.map((r) => [r, d.slug] as const)));
const departmentOrder = new Map(departments.map((d, i) => [d.slug, i]));

/** A category belongs to the department of its nearest listed ancestor, so a subcategory
 * such as "Household & Cleaning" (under "Groceries" in the source) can be sent elsewhere. */
function departmentOfCategory(id: number): DepartmentSlug | undefined {
  for (const a of ancestors(id)) {
    const d = departmentOfRoot.get(a);
    if (d) return d;
  }
  return undefined;
}

/** A product with several categories goes to the first matching department in `departments` order. */
export function departmentOfCategories(ids: number[]): DepartmentSlug {
  const found = ids.map(departmentOfCategory).filter((d): d is DepartmentSlug => !!d);
  found.sort((a, b) => departmentOrder.get(a)! - departmentOrder.get(b)!);
  return found[0] ?? "home";
}

// Some source products carry the source store's brand in their slug, name or description
// ("pastel-oreo-en-cabo-deliverycabo-com", "Pastel Oreo en Cabo | DeliveryCabo.com"). Strip it
// so our URLs and titles only show our own brand. Old slugs keep working through a redirect.
const BRAND_SLUG = /-en-cabo-deliverycabo-com$|-deliverycabo-com$/;
export const cleanSlug = (slug: string) => slug.replace(BRAND_SLUG, "");
export const cleanName = (name: string) =>
  /deliverycabo/i.test(name) ? name.replace(/\s*\|\s*deliverycabo\.com\s*$/i, "").replace(/\s+en Cabo$/i, "").trim() : name;
const cleanText = (text: string) => text.replace(/\bwith Delivery ?Cabo\b/gi, "with us").replace(/\s*\|?\s*deliverycabo\.com/gi, "");

const sourceSlugs = new Set(data.products.map((p) => p.slug));

/** Our own short text for products without a description (we never reuse a source's copy). */
function defaultDescription(name: string, department: DepartmentSlug, categoryIds: number[] = []) {
  const cat = categoryIds.map((id) => data.categories.find((c) => c.id === id)?.name).find(Boolean);
  const from = cat ? ` From our ${cat.toLowerCase()} selection.` : "";
  const where = "delivered to your villa, condo, hotel or yacht in Cabo San Lucas, San José del Cabo and the Tourist Corridor.";
  if (department === "liquor") return `${name}, ${where}${from} Adults ${store.alcoholMinAge}+ only: the person receiving the order shows a valid ID at delivery.`;
  if (department === "pharmacy") return `${name}, ${where}${from} Over-the-counter product: read the label, and ask a pharmacist or doctor if you're unsure.`;
  return `${name}, ${where}${from}`;
}

export const products: Product[] = data.products.map((p) => {
  const department = departmentOfCategories(p.categories);
  const slug = cleanSlug(p.slug);
  return {
    ...p,
    // Fall back to the source slug if the clean one is taken by another product.
    slug: slug !== p.slug && sourceSlugs.has(slug) ? p.slug : slug,
    name: cleanName(p.name),
    description: p.description ? cleanText(p.description) : defaultDescription(cleanName(p.name), department, p.categories),
    department,
    // Experiences and items without a price are booked/quoted on WhatsApp.
    purchasable: p.inStock && p.price > 0 && department !== "experiences",
  };
});

/** Source slug → current slug, for products whose URL changed (301/308 from the old URL). */
const renamedSlugs = new Map(
  data.products.map((p, i) => [p.slug, products[i].slug] as const).filter(([from, to]) => from !== to),
);

export function currentSlug(oldSlug: string) {
  return renamedSlugs.get(oldSlug);
}

const productBySlug = new Map(products.map((p) => [p.slug, p]));
const productById = new Map(products.map((p) => [p.id, p]));

export const catalogInfo = { generatedAt: data.generatedAt, source: data.source, total: products.length };

export function getProduct(slug: string) {
  return productBySlug.get(slug);
}

/** Ids below 800000 are the historical product ids (old carts, config lists): same product + 800000. */
export function getProductById(id: number) {
  return productById.get(id) ?? (id > 0 && id < 100000 ? productById.get(800000 + id) : undefined);
}

export function getCategory(id: number) {
  return categoryById.get(id);
}

/** Categories (with products) that belong to a department, biggest first. */
export function departmentCategories(dept: DepartmentSlug, limit = 24): Category[] {
  const counts = new Map<number, number>();
  for (const p of products) {
    if (p.department !== dept) continue;
    for (const c of p.categories) counts.set(c, (counts.get(c) ?? 0) + 1);
  }
  const roots = new Set(departments.find((d) => d.slug === dept)?.roots);
  return [...counts.entries()]
    .filter(([id, n]) => n > 0 && !roots.has(id) && categoryById.has(id))
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([id]) => categoryById.get(id)!);
}

/** Typo tolerance: the closest catalog word (1 edit for short words, 2 for long ones). */
let vocabulary: string[] | null = null;
function closestWord(t: string): string | null {
  vocabulary ??= [...new Set(products.flatMap((p) => indexOf(p).name.split(" ").filter((w) => w.length >= 3)))];
  const max = t.length >= 7 ? 2 : 1;
  let best: string | null = null;
  let bestD = max + 1;
  for (const w of vocabulary) {
    if (Math.abs(w.length - t.length) > max) continue;
    const d = editDistance(t, w, max);
    if (d < bestD) [best, bestD] = [w, d];
  }
  return best;
}

const searchIndex = new Map<number, { name: string; cats: string }>();
function indexOf(p: Product) {
  let entry = searchIndex.get(p.id);
  if (!entry) {
    const cats = new Set(p.categories.flatMap(ancestors).map((id) => categoryById.get(id)?.name ?? ""));
    entry = { name: ` ${normalize(p.name)}`, cats: ` ${normalize([...cats].join(" "))}` };
    searchIndex.set(p.id, entry);
  }
  return entry;
}

/** 0 when a word is missing; otherwise higher for word-start name hits than category-only hits. */
function matchScore(p: Product, terms: string[][]): number {
  const { name, cats } = indexOf(p);
  let score = p.image ? 0.5 : 0;
  const words = ` ${name.replace(/[^a-z0-9]+/g, " ")} `;
  const wantsCream = terms.some((alts) => alts.some((t) => t.includes("cream") || t === "helado"));
  for (const alts of terms) {
    let best = 0;
    for (const t of alts) {
      const inCats = cats.includes(` ${t}`);
      // Short words ("sal", "ron") only as whole words.
      const hit = t.length <= 3 ? words.includes(` ${t} `) : name.includes(` ${t}`);
      // "ice" means a bag of ice, not ice cream, unless cream was asked for.
      if (hit && t === "ice" && !wantsCream && words.includes(" ice cream ")) best = Math.max(best, 1);
      // Name and category both match ("Bag of ice" in "Ice & Plastics") beats a passing mention;
      // whole-word hits (also plural: "eggs" for "egg") rank above prefixes.
      else if (hit) best = Math.max(best, (inCats ? 4 : 3) + (words.includes(` ${t} `) || words.includes(` ${t}s `) ? 0.5 : 0));
      // Mid-word hits only for longer words: "ron" must not match "Chardonnay", "sal" not "salsa".
      else if (t.length >= 5 && name.includes(t)) best = Math.max(best, 2);
      else if (inCats) best = Math.max(best, 1);
    }
    if (!best) return 0;
    score += best;
  }
  // Shorter names are more specific: "Bag of ice" before "Champagne with Ice Bucket".
  return score + 1 - Math.min(name.length, 100) / 100;
}

export type Query = { dept?: DepartmentSlug; category?: number; q?: string; page?: number; pageSize?: number };

export function searchProducts(query: Query): { total: number; page: number; pages: number; items: Product[]; corrected?: string } {
  const result = runSearch(query);
  if (result.total || !query.q) return result;
  // Nothing found: retry with each unknown word replaced by its closest catalog word ("tequlia" → "tequila").
  const words = normalize(query.q).replace(/ñ/g, "n").split(/[^a-z0-9]+/).filter((t) => t && !STOPWORDS.has(t));
  const fixed = words.map((w) => (w.length >= 4 && !SYNONYMS[w] ? closestWord(w) ?? w : w));
  if (fixed.join(" ") === words.join(" ")) return result;
  const retry = runSearch({ ...query, q: fixed.join(" ") });
  return retry.total ? { ...retry, corrected: fixed.join(" ") } : result;
}

function runSearch({ dept, category, q, page = 1, pageSize = 48 }: Query) {
  const terms = q ? searchTerms(q) : [];
  const scores = new Map<number, number>();
  const filtered = products.filter((p) => {
    if (!p.inStock) return false;
    if (dept && p.department !== dept) return false;
    if (category && !p.categories.some((c) => ancestors(c).includes(category))) return false;
    if (terms.length) {
      const score = matchScore(p, terms);
      if (!score) return false;
      scores.set(p.id, score);
    }
    return true;
  });
  // Best matches first: name hits before category-only hits, products with photos first.
  if (terms.length) filtered.sort((a, b) => scores.get(b.id)! - scores.get(a.id)!);
  // Browsing: the showcase first, then products with real photos first (stable, so catalog order is kept otherwise).
  else filtered.sort((a, b) => featuredRank(a) - featuredRank(b) || Number(!!b.image) - Number(!!a.image));
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(Math.max(1, page), pages);
  return {
    total: filtered.length,
    page: current,
    pages,
    items: filtered.slice((current - 1) * pageSize, current * pageSize),
  };
}

/** Specific in-stock products, in the given order (curated shelves). */
export function productsByIds(ids: number[]) {
  return ids.map(getProductById).filter((p): p is Product => !!p && p.inStock);
}

/** Showcase position of a product (store.featured); the rest tie after it. */
const featuredPosition = new Map(
  Object.values(store.featured).flatMap((ids) => productsByIds(ids).map((p, i) => [p.id, i] as const)),
);
function featuredRank(p: Product) {
  return featuredPosition.get(p.id) ?? Infinity;
}

/** A few in-stock products for a home-page shelf: the showcase first. */
export function shelf(dept: DepartmentSlug, count = 8) {
  const rest = products.filter((p) => p.department === dept && p.inStock && p.image);
  const top = productsByIds(store.featured[dept] ?? []).filter((p) => p.department === dept && p.image);
  return [...new Set([...top, ...rest])].slice(0, count);
}

/** Departments that currently have approved products to browse. */
export function stockedDepartments(): Set<DepartmentSlug> {
  return new Set(products.filter((p) => p.inStock).map((p) => p.department));
}

/** Where a department link should go: its shop listing when it has products, otherwise its
 *  delivery landing page (order by message), so nobody lands on an empty listing. */
export function departmentHrefs(): Record<DepartmentSlug, string> {
  const stocked = stockedDepartments();
  return Object.fromEntries(
    departments.map((d) => {
      const landing = deliveryPageForDept(d.slug);
      return [d.slug, stocked.has(d.slug) || !landing ? `/shop?d=${d.slug}` : `/delivery/${landing.slug}`];
    }),
  ) as Record<DepartmentSlug, string>;
}
