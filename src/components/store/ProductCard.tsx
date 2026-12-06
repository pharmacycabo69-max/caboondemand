import Link from "next/link";
import type { Product } from "@/lib/catalog";
import { formatUSD } from "@/lib/money";
import { whatsappHref } from "@/lib/contact";
import { AddToCartButton } from "./AddToCartButton";

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const onSale = product.regularPrice > product.price;
  return (
    <div className="group flex flex-col">
      <Link
        href={`/product/${product.slug}`}
        className="relative block aspect-square overflow-hidden rounded-2xl bg-sand/60 ring-1 ring-black/[0.04]"
      >
        {product.image ? (
          // Catalog images are pre-sized WebP files; skip Vercel image optimization.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.image}
            alt={product.name}
            loading={priority ? "eager" : "lazy"}
            className="h-full w-full object-contain p-4 mix-blend-multiply transition-transform duration-300 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-slate-400">No image</div>
        )}
        {onSale && (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-coral px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">Sale</span>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-1.5 px-0.5 pt-2.5">
        <div className="flex items-baseline gap-2">
          {product.price > 0 ? (
            <>
              <span className="text-[15px] font-bold text-brand-navy">{formatUSD(product.price)}</span>
              {onSale && <span className="text-xs text-slate-400 line-through">{formatUSD(product.regularPrice)}</span>}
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
              className="flex h-10 w-full items-center justify-center rounded-full border border-slate-300 text-sm font-semibold text-brand-navy hover:border-brand-navy"
            >
              Book on WhatsApp
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
