import Image from "next/image";
import Link from "next/link";
import { getCategory, type Product } from "@/lib/catalog";
import { formatPrice } from "@/lib/money";
import { whatsappHref } from "@/lib/contact";

/** First sentence of a description, for the banner's short pitch. */
function pitch(text: string | null | undefined) {
  if (!text) return "";
  const first = text.split(/(?<=[.!?])\s/)[0] ?? text;
  return first.length > 170 ? `${first.slice(0, 167).trimEnd()}…` : first;
}

/** Full-width photo banner for one experience (massage, live music, proposals…). */
export function ExperienceBanner({ product, priority = false }: { product: Product; priority?: boolean }) {
  const kind = product.categories.map(getCategory).find((c) => c && c.parent !== 0)?.name ?? "Experience";
  const text = pitch(product.description);
  return (
    <article className="group relative overflow-hidden rounded-3xl bg-brand-navy text-white shadow-lg shadow-brand-navy/10">
      <Link href={`/product/${product.slug}`} className="relative block aspect-[16/10] sm:aspect-[16/9] lg:aspect-[21/8]" aria-label={product.name}>
        {product.image && (
          <Image
            src={product.image}
            alt=""
            fill
            priority={priority}
            sizes="(min-width: 1152px) 1152px, 100vw"
            quality={80}
            className="absolute inset-0 h-full w-full object-cover object-[center_25%] transition-transform duration-700 group-hover:scale-[1.03]"
          />
        )}
        <span className="absolute inset-0 bg-gradient-to-t from-brand-navy/80 via-transparent to-transparent sm:bg-gradient-to-r sm:from-brand-navy/90 sm:via-brand-navy/50" />
      </Link>
      {/* Phones: text under the photo. Larger screens: text over the left side of the photo. */}
      <div className="pointer-events-none relative flex flex-col p-5 sm:absolute sm:inset-y-0 sm:left-0 sm:max-w-xl sm:justify-center sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-light">{kind}</p>
        <h2 className="mt-2 font-display text-3xl font-medium leading-tight md:text-5xl">{product.name}</h2>
        {text && <p className="mt-3 line-clamp-3 text-sm text-white/80 md:text-base">{text}</p>}
        <p className="mt-4 text-lg font-bold">{product.price > 0 ? `From ${formatPrice(product.price)}` : "Price on request"}</p>
        <div className="pointer-events-auto mt-5 flex flex-wrap gap-3">
          <a
            href={whatsappHref(`Hi, I'd like to book: ${product.name}`)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 items-center rounded-full bg-gold-dark px-6 font-semibold text-white transition hover:bg-[#7a5d33]"
          >
            Book on WhatsApp
          </a>
          {product.bookingUrl && (
            <a
              href={product.bookingUrl}
              target="_blank"
              rel="noopener"
              className="inline-flex h-12 items-center rounded-full bg-white px-6 font-semibold text-brand-navy transition hover:bg-sand"
            >
              Pay deposit
            </a>
          )}
          <Link
            href={`/product/${product.slug}`}
            className="inline-flex h-12 items-center rounded-full border border-white/40 px-6 font-semibold text-white transition hover:bg-white/10"
          >
            Details
          </Link>
        </div>
      </div>
    </article>
  );
}
