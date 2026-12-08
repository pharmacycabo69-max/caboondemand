import "server-only";
// Catalog health for the admin, computed from the catalog the site actually serves.
import ownCatalogRaw from "@/data/own-catalog.json";
import { products } from "@/lib/catalog";
import { departments } from "@/config/store";
import type { OwnCatalogProduct } from "@/lib/own-catalog";

export type DeptHealth = { slug: string; name: string; total: number; sellable: number; withPhoto: number };

export function catalogHealth() {
  const own = ownCatalogRaw as OwnCatalogProduct[];
  const count = <T,>(items: T[], key: (t: T) => string) =>
    Object.entries(items.reduce<Record<string, number>>((acc, t) => ((acc[key(t)] = (acc[key(t)] ?? 0) + 1), acc), {})).sort(
      (a, b) => b[1] - a[1],
    );

  const depts: DeptHealth[] = departments.map((d) => {
    const items = products.filter((p) => p.department === d.slug);
    return {
      slug: d.slug,
      name: d.name,
      total: items.length,
      sellable: items.filter((p) => p.purchasable).length,
      withPhoto: items.filter((p) => p.image).length,
    };
  });

  const experiences = products.filter((p) => p.department === "experiences");
  return {
    total: products.length,
    sellable: products.filter((p) => p.purchasable).length,
    withPhoto: products.filter((p) => p.image).length,
    depts,
    own: {
      total: own.length,
      byStatus: count(own, (p) => p.status),
      byPriceBasis: count(own, (p) => p.priceBasis ?? "supplier_cost"),
      byImageRights: count(own, (p) => p.imageRights),
      withSupplier: own.filter((p) => p.supplier).length,
      verified: own.filter((p) => p.verifiedAt).length,
    },
    experiences: {
      total: experiences.length,
      withBooking: experiences.filter((p) => p.bookingUrl).length,
    },
  };
}
