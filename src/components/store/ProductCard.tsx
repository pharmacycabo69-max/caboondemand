import Link from "next/link";
import type { Product } from "@/lib/catalog";
import { formatPrice } from "@/lib/money";
import { whatsappHref } from "@/lib/contact";
import { AddToCartButton } from "./AddToCartButton";

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const onSale = product.regularPrice > product.price;
  // Experiences are lifestyle photos: fill the frame instead of the white-background product look.
  const photo = product.department === "experiences";
  return (
    <div className="group flex flex-col">
      <Link
        href={`/product/${product.slug}`}
        className="relative block aspect-square overflow-hidden rounded-2xl bg-ivory ring-1 ring-sand-dark/70 transition-shadow group-hover:shadow-lg group-hover:shadow-brand-navy/5"
      >
        {product.image ? (
          // Catalog images are pre-sized WebP files; skip Vercel image optimization.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.image}
            alt={product.name}
            loading={priority ? "eager" : "lazy"}
            className={`h-full w-full transition-transform duration-500 group-hover:scale-[1.04] ${photo ? "object-cover" : "object-contain p-4 mix-blend-multiply"}`}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-slate-400">No image</div>
        )}
        {onSale && (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-brand-navy px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-gold-light">
            Save {Math.round((1 - product.price / product.regularPrice) * 100)}%
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-1.5 px-0.5 pt-2.5">
        <div className="flex items-baseline gap-2">
          {product.price > 0 ? (
            <>
              <span className="text-base font-semibold text-brand-navy">{formatPrice(product.price)}</span>
              {onSale && <span className="text-xs text-slate-400 line-through">{formatPrice(product.regularPrice)}</span>}
            </>
          ) : (
            <span className="text-sm font-semibold text-brand-navy">Price on request</span>
          )}
        </div>
        <Link href={`/product/${product.slug}`} className="line-clamp-2 min-h-[2.5rem] text-[13px] leading-5 text-slate-600 hover:text-brand-navy">
          {product.name}
        </Link>
        <div className="mt-auto pt-1">
          {product.purchasable ? (
            <AddToCartButton
              item={{
                id: product.id,
                slug: product.slug,
                name: product.name,
                price: product.price,
                image: product.image,
                department: product.department,
              }}
            />
          ) : (
            <a
              href={whatsappHref(`Hi, I'd like to book: ${product.name}`)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-10 w-full items-center justify-center rounded-full border border-slate-300 text-sm font-semibold text-brand-navy hover:border-gold hover:text-gold-dark"
            >
              Book on WhatsApp
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
