import type { Metadata } from "next";
import Link from "next/link";
import { store } from "@/config/store";
import { departmentOfCategories, searchProducts } from "@/lib/catalog";
import { formatUSD } from "@/lib/money";
import { Shelf } from "@/components/store/Shelf";
import { ContactButton } from "@/components/ContactButton";

export const metadata: Metadata = {
  title: "Villa Stocking in Cabo | Groceries Before You Arrive",
  description:
    "Stock your Cabo villa before you arrive: order groceries, drinks and essentials online, pick your arrival date and we deliver to your villa, condo or resort in Los Cabos.",
  alternates: { canonical: "/villa-stocking" },
};

// Curated shelves for an arrival order, by catalog category (ids from src/data/catalog.json).
const shelves = [
  { title: "Coffee & tea", subtitle: "Slow mornings at the villa", category: 224 },
  { title: "Eggs, milk & dairy", subtitle: "Fridge favorites", category: 183 },
  { title: "Fresh fruit", subtitle: "Bananas, berries, avocados & more", category: 89 },
  { title: "Water", subtitle: "Keep the fridge ready", category: 233 },
  { title: "Beer for the cooler", subtitle: "Pool and beach days", category: 131 },
  { title: "Tequila for sunset", subtitle: "Margaritas at the villa", category: 150 },
  { title: "Chips & dips", subtitle: "Poolside snacks", category: 299 },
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

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <section className="bg-brand-navy text-white">
        <div className="mx-auto max-w-6xl px-4 py-12 md:py-20">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-coral">Villa stocking · Los Cabos</p>
          <h1 className="mt-3 max-w-2xl font-display text-4xl font-semibold leading-tight md:text-5xl">Arrive to a stocked villa.</h1>
          <p className="mt-4 max-w-xl text-white/80">
            Order your groceries before the trip, pick your arrival day, and we’ll have water, coffee, breakfast and drinks waiting for you in{" "}
            {store.zones.slice(0, 3).join(", ")} and beyond.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link href="/shop?d=groceries" className="inline-flex h-14 items-center justify-center rounded-full bg-brand-green px-8 font-semibold text-white hover:bg-brand-green-dark">
              Start my villa order
            </Link>
            <ContactButton kind="whatsapp" label="Send us your list" message="Hi! I'd like to stock my villa before I arrive. Here is my list:" variant="light" className="h-14 rounded-full" />
          </div>
          <p className="mt-5 text-sm text-white/60">
            {formatUSD(store.minimumOrderCents)} minimum · Free delivery from {formatUSD(store.freeDeliveryFromCents)} · {store.hours}
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-4 py-10 md:grid-cols-3">
        {steps.map(([title, text], i) => (
          <div key={title} className="rounded-3xl bg-sand p-6">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-navy text-sm font-bold text-white">{i + 1}</span>
            <h2 className="mt-4 font-display text-xl font-semibold text-brand-navy">{title}</h2>
            <p className="mt-1 text-sm text-slate-600">{text}</p>
          </div>
        ))}
      </section>

      {shelves.map((s) => (
        <Shelf
          key={s.category}
          title={s.title}
          subtitle={s.subtitle}
          href={`/shop?d=${departmentOfCategories([s.category])}&c=${s.category}`}
          products={searchProducts({ category: s.category, pageSize: 30 }).items.filter((p) => p.image && p.purchasable).slice(0, 5)}
        />
      ))}

      <section className="mx-auto max-w-3xl px-4 py-12">
        <h2 className="font-display text-3xl font-semibold text-brand-navy">Villa stocking questions</h2>
        <div className="mt-6 divide-y divide-slate-200">
          {faqs.map((f) => (
            <details key={f.q} className="group py-4">
              <summary className="cursor-pointer list-none font-semibold text-brand-navy">{f.q}</summary>
              <p className="mt-2 text-slate-600">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}
