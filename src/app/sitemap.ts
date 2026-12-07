import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { departments } from "@/config/store";
import { deliveryPages } from "@/config/delivery-pages";
import { catalogInfo, products, searchProducts } from "@/lib/catalog";

/** Every public page: landing pages, departments and in-stock products. */
export default function sitemap(): MetadataRoute.Sitemap {
  const updated = new Date(catalogInfo.generatedAt || Date.now());
  const page = (path: string, priority: number, changeFrequency: "daily" | "weekly" | "monthly" = "weekly") => ({
    url: `${site.url}${path}`,
    lastModified: updated,
    changeFrequency,
    priority,
  });

  return [
    page("/", 1, "daily"),
    page("/delivery", 0.9),
    ...deliveryPages.map((p) => page(`/delivery/${p.slug}`, 0.9)),
    page("/shop", 0.9, "daily"),
    // Only departments with approved products; empty listings are noindex.
    ...departments.filter((d) => searchProducts({ dept: d.slug, page: 1, pageSize: 1 }).total > 0).map((d) => page(`/shop?d=${d.slug}`, 0.8, "daily")),
    page("/restaurants", 0.8),
    page("/villa-stocking", 0.8),
    page("/medical", 0.8),
    page("/engagement-rings", 0.7),
    page("/legal", 0.2, "monthly"),
    ...products.filter((p) => p.inStock).map((p) => page(`/product/${p.slug}`, 0.6)),
  ];
}
