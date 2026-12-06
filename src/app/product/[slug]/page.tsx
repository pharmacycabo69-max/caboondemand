import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { departmentBySlug, store } from "@/config/store";
import { site } from "@/config/site";
import { getCategory, getProduct } from "@/lib/catalog";
import { formatUSD } from "@/lib/money";
import { AddToCartButton } from "@/components/store/AddToCartButton";
import { ContactButton } from "@/components/ContactButton";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const product = getProduct((await params).slug);
  if (!product) return {};
  return {
    title: `${product.name} delivery in Los Cabos`,
    description: product.description ?? `Order ${product.name} for delivery to your villa, condo or resort in Los Cabos.`,
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: product.image ? { images: [{ url: product.image }] } : undefined,
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  const product = getProduct((await params).slug);
  if (!product) notFound();
  const dept = departmentBySlug[product.department];
  const category = product.categories.map(getCategory).find(Boolean);
  const isAlcohol = product.department === "liquor";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: product.image ?? undefined,
    offers:
      product.price > 0
        ? {
            "@type": "Offer",
            price: (product.price / 100).toFixed(2),
            priceCurrency: "USD",
            availability: product.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
            seller: { "@type": "Organization", name: site.name },
          }
        : undefined,
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav className="text-sm text-slate-500">
        <Link href="/shop" className="hover:underline">Shop</Link> ›{" "}
        <Link href={`/shop?d=${dept.slug}`} className="hover:underline">{dept.name}</Link>
        {category && (
          <>
            {" "}› <Link href={`/shop?d=${dept.slug}&c=${category.id}`} className="hover:underline">{category.name}</Link>
          </>
        )}
      </nav>

      <div className="mt-6 grid gap-10 md:grid-cols-2">
        <div className="aspect-square overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
          {product.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.image} alt={product.name} className="h-full w-full object-contain p-6" />
          )}
        </div>
        <div>
          <h1 className="text-3xl font-bold text-brand-navy">{product.name}</h1>
          <p className="mt-4 text-2xl font-bold text-brand-navy">
            {product.price > 0 ? formatUSD(product.price) : "Price on request"}
            {product.regularPrice > product.price && (
              <span className="ml-3 text-base font-normal text-slate-400 line-through">{formatUSD(product.regularPrice)}</span>
            )}
          </p>
          {product.description && <p className="mt-4 text-slate-700">{product.description}</p>}
          {isAlcohol && (
            <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
              Alcohol is sold only to adults {store.alcoholMinAge}+. A valid government ID is required at delivery.
            </p>
          )}
          <div className="mt-6 flex flex-col gap-3 sm:max-w-sm">
            {product.purchasable ? (
              <AddToCartButton
                size="lg"
                item={{ id: product.id, slug: product.slug, name: product.name, price: product.price, image: product.image, department: product.department }}
              />
            ) : (
              !product.inStock && <p className="font-semibold text-slate-500">Currently unavailable</p>
            )}
            <ContactButton
              kind="whatsapp"
              label={product.purchasable ? "Ask on WhatsApp" : "Book on WhatsApp"}
              message={`Hi, I'm interested in: ${product.name}`}
              variant="card"
            />
          </div>
          <ul className="mt-8 space-y-1 text-sm text-slate-600">
            <li>Delivery in {store.deliveryTime} · {store.hours}</li>
            <li>Minimum order {formatUSD(store.minimumOrderCents)}</li>
            <li>{store.zones.join(" · ")}</li>
          </ul>
        </div>
      </div>
    </main>
  );
}
