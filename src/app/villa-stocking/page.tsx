import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { store } from "@/config/store";
import { departmentOfCategories, productsByIds, searchProducts, type Product } from "@/lib/catalog";
import { formatPrice, formatUSD } from "@/lib/money";
import { Shelf } from "@/components/store/Shelf";
import { ContactButton } from "@/components/ContactButton";
import { AddBundleButton } from "@/components/store/AddBundleButton";
import { ProductImage } from "@/components/store/ProductArt";
import { ArrowRightIcon, ChatIcon, CheckIcon, ClockIcon, PinIcon } from "@/components/store/Icons";

export const metadata: Metadata = {
  title: "Villa Stocking in Cabo | Groceries Before You Arrive",
  description:
    "Stock your Cabo villa before you arrive: order groceries, drinks and essentials online, pick your arrival date and we deliver to your villa, condo or resort in Los Cabos.",
  alternates: { canonical: "/villa-stocking" },
};

// Hero photo: Unsplash License, stored in public/photos/hero.
const HERO = "/photos/hero/villa-kitchen.webp";

// Category ids from src/data/catalog.json.
const CAT = { coffee: 224, dairy: 183, fruit: 89, water: 233, beer: 131, tequila: 150, chips: 299 };

// Curated shelves for an arrival order.
const shelves = [
  { title: "Coffee & tea", subtitle: "Slow mornings at the villa", category: CAT.coffee },
  { title: "Eggs, milk & dairy", subtitle: "Fridge favorites", category: CAT.dairy },
  { title: "Fresh fruit", subtitle: "Bananas, berries, avocados & more", category: CAT.fruit },
  { title: "Water", subtitle: "Keep the fridge ready", category: CAT.water },
  { title: "Beer for the cooler", subtitle: "Pool and beach days", category: CAT.beer },
  { title: "Tequila for sunset", subtitle: "Margaritas at the villa", category: CAT.tequila },
  { title: "Chips & dips", subtitle: "Poolside snacks", category: CAT.chips },
];

// One-tap arrival bundles, hand-picked by product id. Out-of-stock items drop out automatically.
const bundles = [
  {
    name: "Arrival essentials",
    text: "Water, coffee, milk, avocados and chips, so the first morning is easy.",
    ids: [20092, 11483, 17741, 20098, 12651],
  },
  {
    name: "Sunset at the villa",
    text: "Cold Pacifico, tequila for margaritas, chips, salsa and water for the pool.",
    ids: [4168, 19165, 12651, 6298, 20092],
  },
];

const perks = [
  { icon: ClockIcon, title: "Your arrival day", text: `Pick the date and a 2-hour window, up to ${store.maxDaysAhead} days ahead.` },
  { icon: PinIcon, title: "We get in for you", text: "Concierge, property manager or gate code: we coordinate access on WhatsApp." },
  { icon: CheckIcon, title: "Put away for you", text: "Ask in the notes and cold and frozen items go straight into the fridge." },
  { icon: ChatIcon, title: "No surprise swaps", text: "If something is out, we message you the closest substitute before buying." },
];

const faqs = [
  {
    q: "How far in advance should I order?",
    a: `Order any time up to ${store.maxDaysAhead} days ahead and pick your arrival date and a 2-hour delivery window at checkout. Ordering 2–3 days before arrival gives us the most time to find every brand on your list.`,
  },
  {
    q: "Who receives the groceries if I'm not there yet?",
    a: "Add the concierge, property manager or gate instructions in the order notes. We coordinate access on WhatsApp before delivering.",
  },
  {
    q: "Can you put everything away in the fridge?",
    a: "Yes. Ask for it in the order notes and our team will put cold and frozen items away when they have access to the kitchen.",
  },
  {
    q: "What if a product isn't available?",
    a: "We message you on WhatsApp with the closest substitute before we buy it, so there are no surprises.",
  },
  {
    q: "How much does delivery cost?",
    a: `Delivery is ${formatUSD(store.deliveryFeeCents)} and free on orders from ${formatUSD(store.freeDeliveryFromCents)}. The order minimum is ${formatUSD(store.minimumOrderCents)}.`,
  },
];

function candidates(category: number): Product[] {
  return searchProducts({ category, pageSize: 40 }).items.filter((p) => p.purchasable);
}


export default function VillaStockingPage() {
  const steps = [
    ["Shop your list", "Groceries, drinks, wine and villa essentials in one cart, priced in USD."],
    ["Pick your arrival day", `Choose the date and a 2-hour window at checkout, up to ${store.maxDaysAhead} days ahead.`],
    ["Arrive to a full fridge", "We deliver to your villa, condo or resort and can put everything away."],
  ];
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  const bundleData = bundles
    .map((b) => {
      const items = productsByIds(b.ids).filter((p) => p.purchasable);
      return { ...b, items, total: items.reduce((sum, p) => sum + p.price, 0) };
    })
    .filter((b) => b.items.length >= 3);

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-brand-navy text-white">
        <Image src={HERO} alt="Outdoor villa kitchen next to the pool" fill priority sizes="100vw" quality={85} className="-z-10 object-cover object-[65%_center]" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-brand-navy via-brand-navy/70 to-brand-navy/20 md:bg-gradient-to-r md:from-brand-navy/95 md:via-brand-navy/70 md:to-transparent" />
        <div className="mx-auto flex min-h-[560px] max-w-6xl flex-col justify-end px-4 pb-12 pt-48 md:min-h-[600px] md:justify-center md:py-24">
          <div className="max-w-xl">
            <p className="eyebrow !text-gold-light">Villa stocking · Los Cabos</p>
            <h1 className="mt-5 font-display text-[42px] font-medium leading-[1.04] tracking-tight md:text-6xl">
              Arrive to a <span className="italic text-gold-light">stocked villa.</span>
            </h1>
            <p className="mt-5 max-w-md text-base leading-relaxed text-white/85 md:text-lg">
              Order before your trip, pick your arrival day, and walk in to a full fridge, a stocked bar and coffee for the morning.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              {bundleData.length > 0 && (
                <a href="#bundles" className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-gold-dark px-7 font-semibold text-white transition hover:bg-[#7a5d33]">
                  Start my villa order <ArrowRightIcon className="h-4 w-4" />
                </a>
              )}
              <ContactButton
                kind="whatsapp"
                label="Send us your list"
                message="Hi! I'd like to stock my villa before I arrive. Here is my list:"
                variant="outline"
                className="h-12 !rounded-full !py-0"
              />
            </div>
            <p className="mt-6 text-sm text-white/65">
              {formatUSD(store.minimumOrderCents)} minimum · Free delivery from {formatPrice(store.freeDeliveryFromCents)} · {store.hours}
            </p>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-4 py-14 md:py-20">
        <div className="text-center">
          <p className="eyebrow">Three steps</p>
          <h2 className="mt-2 font-display text-3xl font-medium text-brand-navy md:text-[40px]">How villa stocking works</h2>
        </div>
        <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-10">
          {steps.map(([title, text], i) => (
            <li key={title} className="text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-gold/40 font-display text-xl text-gold">{i + 1}</span>
              <p className="mt-4 font-display text-xl text-brand-navy">{title}</p>
              <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-slate-600">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* One-tap bundles (only when approved products exist) */}
      {bundleData.length > 0 && (
      <section id="bundles" className="scroll-mt-40 bg-sand">
        <div className="mx-auto max-w-6xl px-4 py-14 md:py-20">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="eyebrow">Ready in one tap</p>
              <h2 className="mt-2 font-display text-3xl font-medium text-brand-navy md:text-[40px]">Arrival bundles</h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-slate-600">
              Add a whole bundle, then keep shopping or adjust quantities in your cart. Pick your arrival day at checkout.
            </p>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {bundleData.map((b) => (
              <div key={b.name} className="flex flex-col rounded-3xl bg-white p-6 shadow-sm ring-1 ring-sand-dark md:p-8">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-display text-2xl font-medium text-brand-navy">{b.name}</h3>
                    <p className="mt-1 text-sm text-slate-600">{b.text}</p>
                  </div>
                  <p className="shrink-0 text-right">
                    <span className="block font-display text-2xl font-medium tabular-nums text-brand-navy">{formatPrice(b.total)}</span>
                    <span className="text-xs text-slate-500">{b.items.length} items</span>
                  </p>
                </div>
                <ul className="mt-6 flex-1 divide-y divide-sand-dark/70">
                  {b.items.map((p) => (
                    <li key={p.id} className="flex items-center gap-3 py-2.5">
                      <span className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-white ring-1 ring-sand-dark">
                        <ProductImage src={p.image} name={p.name} dept={p.department} size="thumb" imgClassName="h-full w-full object-contain p-1" />
                      </span>
                      <Link href={`/product/${p.slug}`} className="line-clamp-1 flex-1 text-sm text-slate-700 hover:text-brand-navy">
                        {p.name}
                      </Link>
                      <span className="text-sm font-medium tabular-nums text-brand-navy">{formatPrice(p.price)}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-6">
                  <AddBundleButton
                    label={`Add all ${b.items.length} to cart`}
                    items={b.items.map((p) => ({ id: p.id, slug: p.slug, name: p.name, price: p.price, image: p.image, department: p.department }))}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* What we handle */}
      <section className="mx-auto max-w-6xl px-4 py-14 md:py-16">
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {perks.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold/40 text-gold">
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <p className="font-semibold text-brand-navy">{title}</p>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Shelves */}
      {shelves.map((s) => (
        <Shelf
          key={s.category}
          title={s.title}
          subtitle={s.subtitle}
          href={`/shop?d=${departmentOfCategories([s.category])}&c=${s.category}`}
          products={candidates(s.category).slice(0, 5)}
        />
      ))}

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-4 py-14">
        <div className="text-center">
          <p className="eyebrow">Good to know</p>
          <h2 className="mt-2 font-display text-3xl font-medium text-brand-navy md:text-[40px]">Villa stocking questions</h2>
        </div>
        <div className="mt-8 divide-y divide-sand-dark border-y border-sand-dark">
          {faqs.map((f) => (
            <details key={f.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-brand-navy">
                {f.q}
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-sand-dark text-gold transition group-open:rotate-45" aria-hidden>
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </span>
              </summary>
              <p className="mt-3 leading-relaxed text-slate-600">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Final call to action */}
      <section className="mx-auto max-w-6xl px-4 pb-4">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-brand-navy px-6 py-10 text-white md:flex-row md:items-center md:px-12">
          <div>
            <p className="eyebrow !text-gold-light">Rather just send a list?</p>
            <p className="mt-3 font-display text-2xl font-medium md:text-3xl">
              Message it to your concierge. <span className="italic text-gold-light">We&apos;ll do the rest.</span>
            </p>
          </div>
          <ContactButton
            kind="whatsapp"
            label="Send my list on WhatsApp"
            message="Hi! I'd like to stock my villa before I arrive. Here is my list:"
            variant="light"
            className="h-12 shrink-0 !rounded-full !py-0"
          />
        </div>
      </section>
    </main>
  );
}
