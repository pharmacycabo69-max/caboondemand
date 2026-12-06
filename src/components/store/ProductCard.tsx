import Link from "next/link";
import type { Product } from "@/lib/catalog";
import { formatUSD } from "@/lib/money";
import { whatsappHref } from "@/lib/contact";
import { AddToCartButton } from "./AddToCartButton";

export function ProductCard({ product }: { product: Product }) {
  const onSale = product.regularPrice > product.price;
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
      <Link href={`/product/${product.slug}`} className="block aspect-square bg-slate-50">
        {product.image ? (
          // Remote catalog images are served as-is (no Vercel image optimization quota).
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.image} alt={product.name} loading="lazy" className="h-full w-full object-contain p-3" />
        ) : (
          <div className="flex h-full items-center justify-center text-slate-300">No image</div>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-3">
        <Link href={`/product/${product.slug}`} className="line-clamp-2 text-sm font-medium text-slate-800 hover:underline">
          {product.name}
        </Link>
        <div className="mt-auto flex items-baseline gap-2">
          {product.price > 0 ? (
            <>
              <span className="font-bold text-brand-navy">{formatUSD(product.price)}</span>
              {onSale && <span className="text-xs text-slate-400 line-through">{formatUSD(product.regularPrice)}</span>}
            </>
          ) : (
            <span className="text-sm font-semibold text-brand-navy">Price on request</span>
          )}
        </div>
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
            className="w-full rounded-lg border border-brand-green px-3 py-2 text-center text-sm font-semibold text-brand-green hover:bg-brand-green hover:text-white"
          >
            Book on WhatsApp
          </a>
        )}
      </div>
    </div>
  );
}
