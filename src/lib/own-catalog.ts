// Own Catalog Engine V1: the schema and validation for products Cabo On Demand sells from
// its own, authorized sources. Used by the site (src/lib/catalog.ts) and by the importer
// (scripts/import-own-catalog.ts). Every product needs our own retail price and an image we
// have the right to use (or none). Prices come from a supplier cost (priceBasis "supplier_cost",
// the default: supplier + cost required) or, until suppliers are confirmed, from a market
// reference price plus our markup (priceBasis "market_reference": no supplier or cost yet,
// flagged as a warning). Never source-store photos or descriptions.
//
// Only status "published" products are shown and sold; "out_of_stock" and "on_request" are
// shown but not sold online. Everything else stays private.

export const STATUSES = ["draft", "pending_verification", "approved", "published", "out_of_stock", "on_request", "archived"] as const;
export type Status = (typeof STATUSES)[number];

// open_license: openly licensed photo (e.g. Wikimedia Commons, CC BY-SA) allowing commercial use and
// changes; imageSource must link to the original and imageCredit names author and licence.
export const IMAGE_RIGHTS = ["own_photo", "supplier_licensed", "manufacturer_licensed", "stock_licensed", "open_license", "none"] as const;
export type ImageRights = (typeof IMAGE_RIGHTS)[number];

export const PRICE_BASES = ["supplier_cost", "market_reference"] as const;
export type PriceBasis = (typeof PRICE_BASES)[number];

export type OwnCatalogProduct = {
  id: number; // 800000–899999
  sku: string;
  gtin?: string; // UPC/EAN/GTIN when the item has one
  brand?: string;
  name: string;
  slug: string;
  category: number; // category id from src/data/catalog.json
  description?: string;
  ingredients?: string;
  presentation?: string; // e.g. "Bottle", "Pack of 6"
  size?: string; // e.g. "750"
  unit?: string; // e.g. "ml"
  supplier?: string; // supplier id from src/data/suppliers.json (required for supplier_cost)
  supplierProductId?: string;
  supplierCost?: number; // cents, what we pay (required for supplier_cost)
  retailPrice: number; // cents, what the customer pays (our own price)
  priceBasis?: PriceBasis; // default supplier_cost
  currency: "USD";
  taxClass?: string; // e.g. "IVA 16%", "IVA 0%", "IEPS"
  image?: string; // path under /photos/products/ or an https URL we may use
  imageSource?: string; // who took/licensed it
  imageCredit?: string; // attribution shown with an open_license photo, e.g. "Photo: Jane Doe, CC BY-SA 4.0"
  imageRights: ImageRights;
  verifiedAt?: string; // YYYY-MM-DD: last time price and availability were checked with a supplier
  status: Status;
};

/** Minimum gross margin a published price must keep, as a fraction of the retail price. */
export const MIN_MARGIN = 0.15;

export const grossMargin = (p: Pick<OwnCatalogProduct, "supplierCost" | "retailPrice">) =>
  p.retailPrice > 0 && p.supplierCost !== undefined ? (p.retailPrice - p.supplierCost) / p.retailPrice : 0;

/** Errors block import or publication; warnings are shown in the preview. */
export function validateProduct(p: Partial<OwnCatalogProduct>, knownCategories: Set<number>, knownSuppliers: Set<string>) {
  const errors: string[] = [];
  const warnings: string[] = [];
  const req = (k: keyof OwnCatalogProduct) => {
    if (p[k] === undefined || p[k] === null || p[k] === "") errors.push(`${k} is required`);
  };
  (["id", "sku", "name", "slug", "category", "retailPrice", "currency", "imageRights", "status"] as const).forEach(req);
  if (p.priceBasis !== undefined && !PRICE_BASES.includes(p.priceBasis)) errors.push(`priceBasis must be one of ${PRICE_BASES.join(", ")}`);
  if (p.priceBasis === "market_reference") {
    warnings.push("priced from a market reference: supplier and cost not confirmed yet");
  } else {
    (["supplier", "supplierCost", "verifiedAt"] as const).forEach(req);
  }

  if (p.id !== undefined && !(Number.isInteger(p.id) && p.id >= 800000 && p.id < 900000)) errors.push("id must be an integer 800000–899999");
  if (p.slug && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug)) errors.push("slug must be lowercase words joined by -");
  if (p.category !== undefined && !knownCategories.has(Number(p.category))) errors.push(`unknown category ${p.category}`);
  if (p.supplier && !knownSuppliers.has(p.supplier)) errors.push(`unknown or unapproved supplier ${p.supplier}`);
  if (p.currency && p.currency !== "USD") errors.push("currency must be USD");
  if (p.status && !STATUSES.includes(p.status)) errors.push(`status must be one of ${STATUSES.join(", ")}`);
  if (p.imageRights && !IMAGE_RIGHTS.includes(p.imageRights)) errors.push(`imageRights must be one of ${IMAGE_RIGHTS.join(", ")}`);
  if (p.image && p.imageRights === "none") errors.push("an image needs imageRights other than none");
  if (p.imageRights === "open_license" && !/^https:\/\//.test(p.imageSource ?? "")) errors.push("an open_license image needs imageSource (link to the original)");
  if (p.imageRights === "open_license" && p.image && !p.imageCredit) errors.push("an open_license image needs imageCredit (author and licence)");
  if (p.image && /deliverycabo/i.test(p.image)) errors.push("images from deliverycabo.com are not allowed");
  if (p.gtin && !/^\d{8}$|^\d{12,14}$/.test(p.gtin)) errors.push("gtin must have 8, 12, 13 or 14 digits");
  if (p.verifiedAt && !/^\d{4}-\d{2}-\d{2}$/.test(p.verifiedAt)) errors.push("verifiedAt must be YYYY-MM-DD");

  for (const k of ["supplierCost", "retailPrice"] as const) {
    const v = p[k];
    if (v !== undefined && !(Number.isInteger(v) && v >= 0)) errors.push(`${k} must be a whole number of cents ≥ 0`);
  }
  if (p.retailPrice !== undefined && p.supplierCost !== undefined && Number.isInteger(p.retailPrice) && Number.isInteger(p.supplierCost)) {
    if (p.retailPrice <= p.supplierCost) errors.push("retailPrice must be above supplierCost");
    else if (grossMargin(p as OwnCatalogProduct) < MIN_MARGIN) warnings.push(`gross margin ${(grossMargin(p as OwnCatalogProduct) * 100).toFixed(1)}% is below ${MIN_MARGIN * 100}%`);
  }
  if (p.status === "published") {
    if (!p.retailPrice) errors.push("a published product needs a retailPrice");
    if (!p.image) warnings.push("published without a photo (shows the branded card)");
  }
  return { errors, warnings };
}

/** Shown on the site (product page, shop, search, sitemap). */
export const isVisible = (s: Status) => s === "published" || s === "out_of_stock" || s === "on_request";
/** Sold online through checkout. */
export const isSellable = (s: Status) => s === "published";
