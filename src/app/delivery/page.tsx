import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { conciergePages, deliveryPages, generalFaqs } from "@/config/delivery-pages";
import { site } from "@/config/site";
import { store } from "@/config/store";
import { whatsappHref } from "@/lib/contact";
import { breadcrumbs, faqPage, jsonLd } from "@/lib/seo";
import { ArrowRightIcon } from "@/components/store/Icons";

const TITLE = "Delivery in Cabo San Lucas & San José del Cabo | Anything, to Your Villa";
const DESCRIPTION =
  "Delivery service in Los Cabos: groceries, alcohol, pharmacy, flowers and cakes, restaurant delivery, villa stocking and in-villa experiences, delivered to villas, hotels and yachts in Cabo San Lucas and San José del Cabo.";

export const metadata: Metadata = {
  title: { absolute: `${TITLE} | Cabo On Demand` },
  description: DESCRIPTION,
  alternates: { canonical: "/delivery" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/delivery" },
};

const conciergePhotos: Record<string, string> = {
  "/restaurants": "/photos/hero/restaurant-dinner.webp",
  "/villa-stocking": "/photos/hero/villa-kitchen.webp",
  "/medical": "/photos/doctor.jpg",
  "/engagement-rings": "/photos/hero-ring.webp",
};

export default function DeliveryHub() {
  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(
            faqPage(generalFaqs),
            breadcrumbs([
              { name: "Home", path: "/" },
              { name: "Delivery in Cabo", path: "/delivery" },
            ]),
            {
              "@type": "ItemList",
              name: "Delivery services in Los Cabos",
              itemListElement: [...deliveryPages.map((p) => `/delivery/${p.slug}`), ...conciergePages.map((p) => p.href)].map((path, i) => ({
                "@type": "ListItem",
                position: i + 1,
                url: `${site.url}${path}`,
              })),
            },
          ),
        }}
      />

      <section className="bg-brand-navy text-white">
        <div className="mx-auto max-w-6xl px-4 py-14 md:py-20">
          <p className="eyebrow !text-gold-light">Delivery service · Los Cabos</p>
          <h1 className="mt-4 max-w-3xl font-display text-[42px] font-medium leading-[1.04] tracking-tight md:text-6xl">
            Delivery in Cabo, <span className="italic text-gold-light">all in one place.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/75 md:text-lg">
            Groceries, alcohol, pharmacy, flowers and cakes, dinner from top restaurants, a stocked fridge on arrival and experiences at your villa. One team delivers it all across Cabo San Lucas, San José del Cabo and the Corridor, usually in {store.deliveryTime}.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/shop" className="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-gold px-8 font-semibold text-white transition hover:bg-gold-dark">
              Shop the store <ArrowRightIcon className="h-4 w-4" />
            </Link>
            <a
              href={whatsappHref("Hi, I need something delivered in Cabo")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-14 items-center justify-center rounded-full border border-white/40 px-7 font-semibold text-white transition hover:bg-white/10"
            >
              Ask on WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* Store delivery */}
      <section className="mx-auto max-w-6xl px-4 pt-14">
        <p className="eyebrow">Order online</p>
        <h2 className="mt-2 font-display text-3xl font-medium text-brand-navy md:text-[40px]">Store delivery</h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {deliveryPages.map((p) => (
            <li key={p.slug}>
              <Link href={`/delivery/${p.slug}`} className="group flex h-full gap-4 rounded-3xl border border-sand-dark bg-white p-4 transition hover:border-gold/50 hover:shadow-lg hover:shadow-brand-navy/5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.image} alt="" loading="lazy" className="h-20 w-20 shrink-0 rounded-2xl bg-sand object-cover" />
                <div className="min-w-0">
                  <p className="font-display text-lg leading-tight text-brand-navy">{p.name} in Cabo</p>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-600">{p.items.slice(0, 4).join(", ")}</p>
                  <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-gold-dark">
                    Learn more <ArrowRightIcon className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Concierge delivery */}
      <section className="mx-auto max-w-6xl px-4 pt-14">
        <p className="eyebrow">Concierge</p>
        <h2 className="mt-2 font-display text-3xl font-medium text-brand-navy md:text-[40px]">Restaurants, villa stocking &amp; more</h2>
        <ul className="mt-6 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
          {conciergePages.map((p) => (
            <li key={p.href}>
              <Link href={p.href} className="group relative block aspect-[3/4] overflow-hidden rounded-2xl bg-brand-navy">
                <Image src={conciergePhotos[p.href]} alt="" fill sizes="(min-width: 1024px) 280px, 50vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-navy via-brand-navy/55 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 text-white md:p-5">
                  <p className="font-display text-lg leading-snug md:text-2xl">{p.name}</p>
                  <p className="mt-1 hidden text-sm text-white/75 sm:block">{p.text}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Coverage */}
      <section className="mx-auto max-w-6xl px-4 pt-14">
        <div className="rounded-3xl bg-ivory p-6 md:p-10">
          <h2 className="font-display text-2xl font-medium text-brand-navy md:text-3xl">Where we deliver in Los Cabos</h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600">
            Villas, condos, hotels, resorts and yachts in {store.zones.join(", ")}. {store.hours}.
          </p>
          <ul className="mt-5 flex flex-wrap gap-2">
            {store.zones.map((z) => (
              <li key={z} className="rounded-full border border-gold/40 bg-white px-4 py-1.5 text-sm font-medium text-brand-navy">{z}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-4 py-14">
        <h2 className="text-center font-display text-3xl font-medium text-brand-navy md:text-[40px]">Delivery in Cabo: questions</h2>
        <div className="mt-8 divide-y divide-sand-dark border-y border-sand-dark">
          {generalFaqs.map((f) => (
            <details key={f.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-brand-navy">
                {f.q}
                <span className="text-gold transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}
