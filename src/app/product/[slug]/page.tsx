import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { departmentBySlug, store } from "@/config/store";
import { site } from "@/config/site";
import { isSensitiveDept, SENSITIVE_ATTR } from "@/lib/sensitive";
import { deliveryPageForDept } from "@/config/delivery-pages";
import { fitDescription, productTitle } from "@/lib/seo-text";
import { currentSlug, getCategory, getProduct, searchProducts } from "@/lib/catalog";
import { formatPrice } from "@/lib/money";
import { AddToCartButton } from "@/components/store/AddToCartButton";
import { ProductImage } from "@/components/store/ProductArt";
import { TrackViewItem } from "@/components/analytics/TrackEvents";
import { ContactButton } from "@/components/ContactButton";
import { Shelf } from "@/components/store/Shelf";
import { ClockIcon, PinIcon, ShieldIcon } from "@/components/store/Icons";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const product = getProduct((await params).slug);
  if (!product) return {};
  const isExperience = product.department === "experiences";
  const description = fitDescription(
    product.description ??
      (isExperience ? `Book ${product.name} in Los Cabos on WhatsApp.` : `Order ${product.name} for delivery to your villa, condo or resort in Los Cabos.`),
  );
  return {
    title: productTitle(product.name, isExperience),
    description,
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: {
      title: product.name,
      description,
      url: `/product/${product.slug}`,
      siteName: site.name,
      images: [product.image ? { url: product.image, alt: product.name } : { url: "/photos/og.jpg", width: 1200, height: 630, alt: "Cabo On Demand delivery in Los Cabos" }],
    },
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) {
    // Old URL of a product whose slug was cleaned up: send it (and its ranking) to the new one.
    const moved = currentSlug(slug);
    if (moved) permanentRedirect(`/product/${moved}`);
    notFound();
  }
  const dept = departmentBySlug[product.department];
  const category = product.categories.map(getCategory).find(Boolean);
  const isAlcohol = product.department === "liquor";
  const isExperience = product.department === "experiences";
  const isCelebration = product.department === "celebrations";
  const landing = deliveryPageForDept(product.department);
  const priceLabel = product.price > 0 ? (isExperience ? `From ${formatPrice(product.price)}` : formatPrice(product.price)) : "Price on request";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: String(product.id),
    ...(category ? { category: category.name } : {}),
    url: `${site.url}/product/${product.slug}`,
    description: product.description,
    image: product.image ? new URL(product.image, site.url).toString() : undefined,
    offers:
      product.price > 0
        ? {
            "@type": "Offer",
            price: (product.price / 100).toFixed(2),
            priceCurrency: "USD",
            url: `${site.url}/product/${product.slug}`,
            availability: product.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
            seller: { "@type": "Organization", name: site.name },
          }
        : undefined,
  };

  const crumbs = [
    { name: "Shop", url: "/shop" },
    { name: dept.name, url: `/shop?d=${dept.slug}` },
    ...(category ? [{ name: category.name, url: `/shop?d=${dept.slug}&c=${category.id}` }] : []),
    { name: product.name, url: `/product/${product.slug}` },
  ];
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: `${site.url}${c.url}` })),
  };

  const item = { id: product.id, slug: product.slug, name: product.name, price: product.price, image: product.image, department: product.department };
  const related = searchProducts({ dept: product.department, category: category?.id, pageSize: 6 }).items.filter((p) => p.id !== product.id).slice(0, 5);

  return (
    <main>
      {isSensitiveDept(product.department) && <div {...{ [SENSITIVE_ATTR]: "" }} hidden />}
      <TrackViewItem item={{ id: product.id, name: product.name, price: product.price, department: product.department }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
      <div className="mx-auto max-w-6xl px-4 pt-4 md:pt-8">
        <nav className="no-scrollbar flex gap-1.5 overflow-x-auto whitespace-nowrap text-xs text-slate-500" aria-label="Breadcrumb">
          <Link href="/shop" className="hover:text-brand-navy">Shop</Link>
          <span>/</span>
          <Link href={`/shop?d=${dept.slug}`} className="hover:text-brand-navy">{dept.name}</Link>
          {category && (
            <>
              <span>/</span>
              <Link href={`/shop?d=${dept.slug}&c=${category.id}`} className="hover:text-brand-navy">{category.name}</Link>
            </>
          )}
        </nav>

        {isExperience && product.image && (
          <div className="relative mt-4 aspect-[4/3] overflow-hidden rounded-3xl sm:aspect-[16/9] md:mt-6 lg:aspect-[21/8]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={product.image} alt={product.name} className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-brand-navy/70 via-transparent to-transparent" />
          </div>
        )}

        <div className={`mt-4 grid gap-6 md:mt-6 md:gap-12 ${isExperience && product.image ? "md:grid-cols-[1.4fr_1fr]" : "md:grid-cols-2"}`}>
          <div className={`relative aspect-[4/3] overflow-hidden rounded-3xl md:aspect-square bg-sand/70 ring-1 ring-black/[0.04] ${isExperience && product.image ? "hidden" : ""}`}>
            <ProductImage src={product.image} name={product.name} dept={product.department} loading="eager" sizes="(min-width: 768px) 560px, 100vw" imgClassName="h-full w-full object-contain p-8 mix-blend-multiply md:p-12" />
            {product.imageCredit && (
              <a href={product.imageCredit.url} target="_blank" rel="noopener nofollow" className="absolute bottom-2 right-3 rounded bg-white/85 px-1.5 py-0.5 text-[10px] text-slate-600 underline-offset-2 hover:underline">
                {product.imageCredit.label}
              </a>
            )}
            {product.regularPrice > product.price && (
              <span className="absolute left-4 top-4 rounded-full bg-brand-navy px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-light">Sale</span>
            )}
          </div>
          <div className="md:py-4">
            <p className="eyebrow">{category?.name ?? dept.name}</p>
            <h1 className="mt-2 font-display text-[30px] font-medium leading-tight tracking-tight text-brand-navy md:text-[42px]">{product.name}</h1>
            <p className="mt-4 flex items-baseline gap-3">
              <span className="font-display text-[34px] font-medium tabular-nums text-brand-navy">{priceLabel}</span>
              {product.regularPrice > product.price && (
                <span className="text-lg text-slate-400 line-through">{formatPrice(product.regularPrice)}</span>
              )}
            </p>
            {product.description && <p className="mt-5 leading-relaxed text-slate-600">{product.description}</p>}
            {isAlcohol && (
              <p className="mt-5 border-l-2 border-gold bg-sand/70 py-3 pl-4 pr-3 text-sm text-slate-700">
                Alcohol is sold only to adults {store.alcoholMinAge}+. A valid government ID is required at delivery.
              </p>
            )}

            {isCelebration && (
              <p className="mt-5 border-l-2 border-gold bg-sand/70 py-3 pl-4 pr-3 text-sm text-slate-700">
                Planning a surprise? Choose the delivery date and window at checkout, up to {store.maxDaysAhead} days ahead.
              </p>
            )}

            {/* Mobile deposit link (the sticky bar below has the WhatsApp button) */}
            {product.bookingUrl && (
              <a href={product.bookingUrl} target="_blank" rel="noopener" className="mt-6 flex h-12 items-center justify-center rounded-full bg-brand-navy font-semibold text-white hover:bg-brand-navy/90 md:hidden">
                Pay deposit
              </a>
            )}

            {/* Desktop actions (mobile uses the sticky bar below) */}
            <div className="mt-7 hidden max-w-sm flex-col gap-3 md:flex">
              {product.purchasable ? <AddToCartButton size="lg" item={item} /> : !product.inStock && <p className="font-semibold text-slate-500">Currently unavailable</p>}
              <ContactButton
                kind="whatsapp"
                label={product.purchasable ? "Ask on WhatsApp" : "Book on WhatsApp"}
                message={`Hi, I'm interested in: ${product.name}`}
                variant="card"
                className="h-14 !rounded-full"
              />
              {product.bookingUrl && (
                <a href={product.bookingUrl} target="_blank" rel="noopener" className="flex h-14 items-center justify-center rounded-full bg-brand-navy font-semibold text-white hover:bg-brand-navy/90">
                  Pay deposit
                </a>
              )}
            </div>

            {isExperience && (
              <ul className="mt-8 divide-y divide-slate-100 rounded-2xl border border-slate-200 text-sm text-slate-600">
                <li className="flex items-center gap-3 p-4"><ShieldIcon className="h-5 w-5 shrink-0 text-brand-green" />Planned and run with Cabo Surprise, our sister brand in Los Cabos.</li>
                <li className="flex items-center gap-3 p-4"><ClockIcon className="h-5 w-5 shrink-0 text-brand-green" />Book as early as you can, especially for weekends and holidays.</li>
                <li className="flex items-center gap-3 p-4"><PinIcon className="h-5 w-5 shrink-0 text-brand-green" />We confirm the details, location and price on WhatsApp before you book.</li>
              </ul>
            )}
            <ul className={`mt-8 divide-y ${isExperience ? "hidden" : ""} divide-slate-100 rounded-2xl border border-slate-200 text-sm text-slate-600`}>
              <li className="flex items-center gap-3 p-4"><ClockIcon className="h-5 w-5 text-brand-green" />Delivery in {store.deliveryTime} · {store.hours}</li>
              <li className="flex items-center gap-3 p-4"><PinIcon className="h-5 w-5 text-brand-green" />{store.zones.join(" · ")}</li>
              <li className="flex items-center gap-3 p-4"><ShieldIcon className="h-5 w-5 text-brand-green" />Minimum order {formatPrice(store.minimumOrderCents)} · secure checkout</li>
            </ul>
            {landing && !isExperience && (
              <p className="mt-4 text-sm text-slate-600">
                <Link href={`/delivery/${landing.slug}`} className="font-semibold text-brand-navy underline decoration-gold underline-offset-4 hover:text-gold-dark">
                  {landing.name} in Cabo
                </Link>
                : areas, times and FAQs.
              </p>
            )}
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <div className="mt-6">
          <Shelf title="You may also like" href={`/shop?d=${dept.slug}${category ? `&c=${category.id}` : ""}`} products={related} />
        </div>
      )}

      {/* Mobile sticky action bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 p-3 backdrop-blur-md md:hidden" style={{ paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom))" }}>
        <div className="flex items-center gap-3">
          <div className="min-w-0 shrink-0">
            <p className="text-lg font-bold leading-none text-brand-navy">{product.price > 0 ? priceLabel : "On request"}</p>
            <p className="mt-1 text-[11px] text-slate-500">{isExperience ? "Booked on WhatsApp" : `${store.deliveryTime} delivery`}</p>
          </div>
          <div className="flex-1">
            {product.purchasable ? (
              <AddToCartButton size="lg" item={item} />
            ) : (
              <ContactButton kind="whatsapp" label="Book on WhatsApp" message={`Hi, I'd like to book: ${product.name}`} className="h-14 w-full !rounded-full" />
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
