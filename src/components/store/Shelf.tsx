import Link from "next/link";
import type { Product } from "@/lib/catalog";
import { ProductCard } from "./ProductCard";
import { ArrowRightIcon } from "./Icons";

/** Horizontal, swipeable product row on phones; grid on desktop. */
export function Shelf({ title, subtitle, href, products, seeAll = "See all" }: { title: string; subtitle?: string; href: string; products: Product[]; seeAll?: string }) {
  if (!products.length) return null;
  return (
    <section className="mx-auto max-w-6xl py-8 md:py-10">
      <div className="mx-4 flex items-end justify-between gap-4 border-b border-sand-dark pb-4">
        <div>
          {subtitle && <p className="eyebrow">{subtitle}</p>}
          <h2 className="mt-1.5 font-display text-2xl font-medium text-brand-navy md:text-[32px]">{title}</h2>
        </div>
        <Link href={href} className="flex shrink-0 items-center gap-1 text-sm font-semibold text-gold-dark underline-offset-4 transition hover:text-brand-navy hover:underline">
          {seeAll} <ArrowRightIcon className="h-4 w-4" />
        </Link>
      </div>
      <div className="no-scrollbar mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 md:grid md:grid-cols-5 md:gap-5 md:overflow-visible">
        {products.map((p) => (
          <div key={p.id} className="w-[44%] shrink-0 snap-start sm:w-[30%] md:w-auto">
            <ProductCard product={p} />
          </div>
        ))}
      </div>
    </section>
  );
}
