import type { Metadata } from "next";
import Image from "next/image";
import { cities, restaurants } from "@/config/restaurants";
import { whatsappHref } from "@/lib/contact";
import { ArrowRightIcon } from "@/components/store/Icons";

export const metadata: Metadata = {
  title: { absolute: "Restaurant Delivery in Los Cabos | Top Restaurants to Your Villa" },
  description:
    "Dinner from the best restaurants in Cabo San Lucas and San José del Cabo, picked up and delivered to your villa, condo or yacht by our own team. Order on WhatsApp.",
  alternates: { canonical: "/restaurants" },
};

// Unsplash License, stored in public/photos/hero.
const HERO = "/photos/hero/restaurant-dinner.webp";
const slug = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-");

const steps = [
  { t: "Choose a restaurant", d: "Pick from the list, or any restaurant in Los Cabos, and send us your order on WhatsApp." },
  { t: "We confirm the total", d: "Restaurant bill plus our delivery fee, confirmed with you before we order." },
  { t: "Personal pick-up", d: "Our own team picks it up and brings it to your door, carefully and on time." },
];

const faqs = [
  { q: "Can you deliver from a restaurant that isn't listed?", a: "Usually, yes. Tell us the restaurant and your order on WhatsApp and we'll confirm." },
  { q: "How much is delivery?", a: "It depends on the restaurant and where you're staying. We confirm the delivery fee together with the restaurant bill before ordering." },
  { q: "Can I order for a set time?", a: "Yes. Tell us when you'd like dinner and we'll time the pick-up so it arrives hot." },
];

export default function RestaurantsPage() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-brand-navy text-white">
        <Image src={HERO} alt="Fine-dining table with plated dishes and red wine" fill priority sizes="100vw" quality={85} className="-z-10 object-cover object-[60%_center]" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-brand-navy via-brand-navy/70 to-brand-navy/10 md:bg-gradient-to-r md:from-brand-navy md:via-brand-navy/75 md:to-transparent" />
        <div className="mx-auto flex min-h-[520px] max-w-6xl flex-col justify-end px-4 pb-12 pt-40 md:min-h-[580px] md:justify-center md:py-24">
          <div className="max-w-xl">
            <p className="eyebrow !text-gold-light">Restaurant delivery · Los Cabos</p>
            <h1 className="mt-5 font-display text-[42px] font-medium leading-[1.04] tracking-tight md:text-6xl">
              Cabo&apos;s best tables, <span className="italic text-gold-light">at your villa.</span>
            </h1>
            <p className="mt-5 max-w-md text-base leading-relaxed text-white/80 md:text-lg">
              Dinner from top restaurants in Cabo San Lucas and San José del Cabo, picked up and delivered personally by our team.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a
                href={whatsappHref("Hi, I'd like restaurant delivery tonight")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-14 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-gold-dark px-8 text-base font-semibold text-white shadow-lg shadow-black/20 transition hover:bg-[#7a5d33]"
              >
                Order on WhatsApp <ArrowRightIcon className="h-4 w-4" />
              </a>
              {cities.map((c) => (
                <a key={c} href={`#${slug(c)}`} className="inline-flex h-14 items-center justify-center whitespace-nowrap rounded-full border border-white/40 px-6 text-base font-semibold text-white backdrop-blur-sm transition hover:bg-white/10">
                  {c}
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="border-b border-sand-dark bg-ivory">
        <ol className="mx-auto grid max-w-6xl gap-6 px-4 py-8 md:grid-cols-3 md:py-10">
          {steps.map((s, i) => (
            <li key={s.t} className="flex gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold/40 font-display text-gold">{i + 1}</span>
              <div>
                <p className="font-semibold text-brand-navy">{s.t}</p>
                <p className="mt-0.5 text-sm text-slate-600">{s.d}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Restaurants by city */}
      {cities.map((city) => (
        <section key={city} id={slug(city)} className="mx-auto max-w-6xl scroll-mt-28 px-4 pt-14">
          <p className="eyebrow">Deliver from</p>
          <h2 className="mt-1.5 font-display text-3xl font-medium text-brand-navy md:text-[40px]">{city}</h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {restaurants
              .filter((r) => r.city === city)
              .map((r) => (
                <li key={r.name} className="group flex flex-col overflow-hidden rounded-3xl border border-sand-dark bg-white transition hover:border-gold/50 hover:shadow-lg hover:shadow-brand-navy/5">
                  <div className="relative aspect-[16/10] overflow-hidden bg-sand">
                    <Image
                      src={r.photo}
                      alt={`${r.cuisine} dish`}
                      fill
                      sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
                      className="object-cover transition duration-500 group-hover:scale-105"
                    />
                    <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-navy backdrop-blur">
                      {r.cuisine}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <p className="font-display text-xl leading-tight text-brand-navy">{r.name}</p>
                    <p className="mt-1 text-xs font-semibold uppercase tracking-[0.14em] text-gold-dark">{r.area}</p>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">{r.note}</p>
                    <div className="mt-5 flex gap-2">
                      <a
                        href={whatsappHref(`Hi, I'd like delivery from ${r.name} (${r.city}). My order: `)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-brand-navy px-4 text-sm font-semibold text-white transition hover:bg-brand-navy/90"
                      >
                        Order on WhatsApp <ArrowRightIcon className="h-4 w-4" />
                      </a>
                      {r.menuUrl && (
                        <a
                          href={r.menuUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${r.name} menu (opens in a new tab)`}
                          className="inline-flex h-11 items-center justify-center whitespace-nowrap rounded-full border border-brand-navy/20 px-4 text-sm font-semibold text-brand-navy transition hover:border-gold hover:text-gold-dark"
                        >
                          Menu
                        </a>
                      )}
                    </div>
                  </div>
                </li>
              ))}
          </ul>
        </section>
      ))}

      {/* FAQ + disclaimer */}
      <section className="mx-auto max-w-3xl px-4 py-14 md:py-20">
        <h2 className="text-center font-display text-3xl font-medium text-brand-navy md:text-[40px]">Questions</h2>
        <div className="mt-8 divide-y divide-sand-dark border-y border-sand-dark">
          {faqs.map((f) => (
            <details key={f.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-brand-navy">
                {f.q}
                <span className="text-gold transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{f.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-8 text-center text-xs leading-relaxed text-slate-400">
          Cabo On Demand is an independent delivery service. We order and pick up on your behalf; restaurant names belong to their owners and do not imply a partnership.
        </p>
      </section>
    </main>
  );
}
