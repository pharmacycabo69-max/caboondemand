import "server-only";
import raw from "@/data/catalog.json";
import { departments, store, type DepartmentSlug } from "@/config/store";
import { ownCategories, ownProducts } from "@/config/own-products";

export type Category = { id: number; name: string; slug: string; parent: number; count: number };

export type Product = {
  id: number;
  name: string;
  slug: string;
  price: number; // cents
  regularPrice: number; // cents
  categories: number[];
  image: string | null; // "/products/<id>.webp" once mirrored, else a remote URL
  sourceImage?: string;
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

/** Applies store.priceMarkup; $100+ prices round to whole dollars, smaller ones to cents. */
export function markup(cents: number, factor = store.priceMarkup): number {
  if (!cents) return cents;
  const raised = cents * factor;
  return raised >= 10000 ? Math.round(raised / 100) * 100 : Math.round(raised);
}
// Every price, own products included, gets the store markup.
// Own products go first; without categories they fall into "home" (Villa Essentials).
const data: RawCatalog = {
  ...synced,
  categories: [...synced.categories, ...ownCategories],
  products: [
    ...ownProducts.map((p) => ({ ...p, categories: p.categories ?? [], type: "simple", price: markup(p.price), regularPrice: markup(p.regularPrice) })),
    ...synced.products.map((p) => ({ ...p, price: markup(p.price), regularPrice: markup(p.regularPrice) })),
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

export const products: Product[] = data.products.map((p) => {
  const department = departmentOfCategories(p.categories);
  return {
    ...p,
    department,
    // Experiences and items without a price are booked/quoted on WhatsApp.
    purchasable: p.inStock && p.price > 0 && department !== "experiences",
  };
});

const productBySlug = new Map(products.map((p) => [p.slug, p]));
const productById = new Map(products.map((p) => [p.id, p]));

export const catalogInfo = { generatedAt: data.generatedAt, source: data.source, total: products.length };

export function getProduct(slug: string) {
  return productBySlug.get(slug);
}

export function getProductById(id: number) {
  return productById.get(id);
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

function normalize(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

export type Query = { dept?: DepartmentSlug; category?: number; q?: string; page?: number; pageSize?: number };

export function searchProducts({ dept, category, q, page = 1, pageSize = 48 }: Query) {
  const terms = q ? normalize(q).split(/\s+/).filter(Boolean) : [];
  const filtered = products.filter((p) => {
    if (!p.inStock) return false;
    if (dept && p.department !== dept) return false;
    if (category && !p.categories.some((c) => ancestors(c).includes(category))) return false;
    if (terms.length) {
      const name = normalize(p.name);
      if (!terms.every((t) => name.includes(t))) return false;
    }
    return true;
  });
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(Math.max(1, page), pages);
  return {
    total: filtered.length,
    page: current,
    pages,
    items: filtered.slice((current - 1) * pageSize, current * pageSize),
  };
}

/** A few in-stock products for a home-page shelf. */
export function shelf(dept: DepartmentSlug, count = 8) {
  return products.filter((p) => p.department === dept && p.inStock && p.image).slice(0, count);
}
