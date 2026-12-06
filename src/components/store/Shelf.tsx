import Link from "next/link";
import type { Product } from "@/lib/catalog";
import { ProductCard } from "./ProductCard";
import { ArrowRightIcon } from "./Icons";

/** Horizontal, swipeable product row on phones; grid on desktop. */
export function Shelf({ title, subtitle, href, products }: { title: string; subtitle?: string; href: string; products: Product[] }) {
  if (!products.length) return null;
  return (
    <section className="mx-auto max-w-6xl py-6 md:py-8">
      <div className="flex items-end justify-between gap-4 px-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-brand-navy md:text-[28px]">{title}</h2>
          {subtitle && <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>}
        </div>
        <Link href={href} className="flex shrink-0 items-center gap-1 text-sm font-semibold text-brand-green hover:underline">
          See all <ArrowRightIcon className="h-4 w-4" />
        </Link>
      </div>
      <div className="no-scrollbar mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 md:grid md:grid-cols-5 md:gap-5 md:overflow-visible">
        {products.map((p) => (
          <div key={p.id} className="w-[44%] shrink-0 snap-start sm:w-[30%] md:w-auto">
            <ProductCard product={p} />
          </div>
        ))}
      </div>
    </section>
  );
}
