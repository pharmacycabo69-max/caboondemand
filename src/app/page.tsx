import Image from "next/image";
import Link from "next/link";
import { departments, store } from "@/config/store";
import { departmentHrefs, productsByIds, shelf } from "@/lib/catalog";
import { PromoTicket } from "@/components/store/PromoTicket";
import { SearchBox } from "@/components/store/SearchBox";
import { whatsappHref } from "@/lib/contact";
import { Shelf } from "@/components/store/Shelf";
import { SouvenirsSection } from "@/components/store/SouvenirsSection";
import { ArrowRightIcon, ChatIcon, ClockIcon, PinIcon, ShieldIcon } from "@/components/store/Icons";
import { conciergePages, deliveryPages, generalFaqs } from "@/config/delivery-pages";
import { faqPage, jsonLd, localBusiness, website } from "@/lib/seo";

// Concierge services band (photos: Unsplash License / Cabo Surprise).
const services = [
  { href: "/restaurants", src: "/photos/hero/restaurant-dinner.webp", alt: "Fine-dining table with plated dishes and wine", kicker: "Restaurants", title: "Cabo’s best tables, at your villa", cta: "See restaurants" },
  { href: "/villa-stocking", src: "/photos/hero/market.webp", alt: "Fresh tropical fruit", kicker: "Villa stocking", title: "A full fridge before you land", cta: "Plan my arrival" },
  { href: "/medical", src: "/photos/doctor.jpg", alt: "Doctor arriving at a villa", kicker: "Doctor & IV", title: "Care at your door, within the hour", cta: "Medical services" },
  { href: "/engagement-rings", src: "/photos/hero-ring.webp", alt: "Diamond engagement ring", kicker: "Engagement rings", title: "A custom ring for the proposal", cta: "Design a ring" },
];

const shelfCopy: Record<string, string> = {
  liquor: "Tequila, wine and champagne, delivered cold",
  groceries: "Stock the villa before you arrive",
  celebrations: "Flowers, cakes and balloons for every occasion",
  experiences: "Proposals, photoshoots and private celebrations",
};

export default function StoreHome() {
  const deptHrefs = departmentHrefs();
  const trust = [
    { icon: ClockIcon, title: store.deliveryTime, text: "Typical delivery time" },
    { icon: PinIcon, title: "All of Los Cabos", text: "Villas, condos, resorts & yachts" },
    { icon: ChatIcon, title: "Personal concierge", text: "English & Spanish on WhatsApp" },
    { icon: ShieldIcon, title: "Secure checkout", text: "Card via Stripe or pay on delivery" },
  ];

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(localBusiness(), website(), faqPage(generalFaqs)) }} />
      {/* Hero: one large photo of Cabo. On desktop the copy sits on the sky and the ticket on the
          open water (bottom left), so El Arco and the yachts stay uncovered. On phones the photo
          is shown whole, under the copy. */}
      <section className="relative isolate overflow-hidden bg-brand-navy text-white lg:h-[calc(100svh-var(--chrome-h,145px))] lg:min-h-[560px]">
        <div className="mx-auto flex max-w-6xl flex-col px-4 pt-10 md:pt-14 lg:h-full lg:justify-between lg:py-10">
          <div className="[text-shadow:0_1px_14px_rgba(11,27,51,0.5)]">
            <p className="eyebrow !text-gold-light">Your concierge in Los Cabos</p>
            <h1 className="mt-4 font-display text-[44px] font-medium leading-[1.02] tracking-tight md:text-6xl lg:text-[52px] xl:text-[60px]">
              Anything in Cabo,
              <br className="lg:hidden" />{" "}
              <span className="italic text-gold-light">delivered to you.</span>
            </h1>
            <div className="mt-5 lg:flex lg:items-center lg:gap-8">
              <p className="max-w-md text-base leading-relaxed text-white/90 md:text-lg">
                Market, wine, restaurants, a doctor, even a custom ring. If it&apos;s in Cabo, we&apos;ll get it.
              </p>
              <a
                href={whatsappHref("Hi, I'm looking for something in Cabo: ")}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-7 inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-gold-dark px-7 font-semibold text-white shadow-lg shadow-black/20 transition [text-shadow:none] hover:bg-[#7a5d33] lg:mt-0"
              >
                Ask your concierge <ArrowRightIcon className="h-4 w-4" />
              </a>
            </div>
            {/* Phones: the header only shows a search icon, so the shop's search sits right here. */}
            <div className="mt-6 [text-shadow:none] md:hidden">
              <SearchBox size="lg" placeholder="Search 7,000+ products…" />
            </div>
          </div>

          {/* Photo: full-bleed block on phones, background of the whole hero on desktop. */}
          <div className="relative -mx-4 mt-10 aspect-[3/2] overflow-hidden lg:absolute lg:inset-0 lg:-z-10 lg:m-0 lg:aspect-auto">
            <Image
              src="/photos/hero/cabo-arch-yachts-4k.webp"
              alt="Sailboats anchored by El Arco in Cabo San Lucas at golden hour"
              fill
              priority
              sizes="100vw"
              quality={90}
              className="object-cover object-[center_40%] hero-zoom"
            />
            {/* Desktop only: a soft shade behind the copy at the top, over the sky. */}
            <div className="absolute inset-0 hidden bg-[linear-gradient(180deg,rgba(11,27,51,0.62)_0%,rgba(11,27,51,0.3)_24%,transparent_42%)] lg:block" />
          </div>

          <div className="w-full max-w-md py-8 lg:max-w-[460px] lg:py-0">
            <PromoTicket />
          </div>
        </div>
      </section>

      {/* Trust band */}
      <section className="border-b border-sand-dark bg-ivory">
        <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-x-4 gap-y-5 px-4 py-6 md:grid-cols-4 md:py-7">
          {trust.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold/30 text-gold"><Icon className="h-[18px] w-[18px]" /></span>
              <div>
                <p className="text-sm font-semibold text-brand-navy">{title}</p>
                <p className="text-xs text-slate-500">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Departments */}
      <section className="mx-auto max-w-6xl px-4 pt-14 md:pt-20">
        <div className="text-center">
          <p className="eyebrow">The collection</p>
          <h2 className="mt-2 font-display text-3xl font-medium text-brand-navy md:text-[40px]">Everything for your stay</h2>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-6">
          {departments.map((d) => (
            <Link
              key={d.slug}
              href={deptHrefs[d.slug]}
              className="group relative aspect-[4/5] overflow-hidden rounded-2xl bg-sand md:aspect-[3/4]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={d.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-navy/90 via-brand-navy/25 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                <p className="font-display text-lg font-medium leading-tight lg:text-[17px] xl:text-xl">{d.name}</p>
                <p className="mt-1 line-clamp-2 text-xs text-white/75">{d.tagline}</p>
                <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-light">
                  Shop <ArrowRightIcon className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Concierge services: what we do beyond the catalog */}
      <section className="mx-auto max-w-6xl px-4 pt-16 md:pt-24">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">Beyond the store</p>
            <h2 className="mt-2 max-w-2xl font-display text-3xl font-medium leading-tight text-brand-navy md:text-[40px]">
              Your concierge for <span className="italic text-gold-dark">everything else.</span>
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-slate-600">
            Dinner from the best tables in town, a stocked villa on arrival, a doctor at your door or the ring for the proposal. One message is all it takes.
          </p>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
          {services.map((s) => (
            <Link key={s.href} href={s.href} className="group relative aspect-[3/4] overflow-hidden rounded-2xl bg-brand-navy">
              <Image src={s.src} alt={s.alt} fill sizes="(min-width: 1024px) 280px, 50vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-navy via-brand-navy/55 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-white md:p-5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-light">{s.kicker}</p>
                <p className="mt-1.5 font-display text-[17px] leading-snug sm:text-xl md:text-2xl">{s.title}</p>
                <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-white/80 transition group-hover:text-gold-light">
                  {s.cta} <ArrowRightIcon className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Butcher's cuts */}
      <div className="mt-6">
        <Shelf
          title="Butcher's cuts"
          subtitle="Steaks for the villa grill"
          href={`/shop?d=groceries&c=${store.meatCategory}`}
          products={productsByIds(store.butcherCuts)}
        />
      </div>

      {/* Shelves */}
      <div className="mt-6">
        {departments
          // Pharmacy and villa essentials are reached from their tiles: pack shots, not showcase material.
          .filter((d) => d.slug !== "home" && d.slug !== "pharmacy")
          .map((d) => (
            <Shelf key={d.slug} title={d.name} subtitle={shelfCopy[d.slug]} href={`/shop?d=${d.slug}`} products={shelf(d.slug, 5)} />
          ))}
      </div>

      <SouvenirsSection />

      {/* How it works */}
      <section className="bg-ivory">
        <div className="mx-auto max-w-6xl px-4 py-14 md:py-20">
          <div className="text-center">
            <p className="eyebrow">Simple as it should be</p>
            <h2 className="mt-2 font-display text-3xl font-medium text-brand-navy md:text-[40px]">How it works</h2>
          </div>
          <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-10">
            {[
              ["Choose", "Browse 7,000+ products, or message your concierge on WhatsApp."],
              ["Schedule", "Pick a delivery window today, or for the day you arrive."],
              ["Relax", `We deliver to your villa, condo, resort or yacht, usually in ${store.deliveryTime}.`],
            ].map(([t, d], i) => (
              <li key={t} className="text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-gold/40 font-display text-xl text-gold">{i + 1}</span>
                <p className="mt-4 font-display text-xl text-brand-navy">{t}</p>
                <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-slate-600">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Delivery in Cabo: every service, linked, plus the common questions */}
      <section className="mx-auto max-w-6xl px-4 pt-14 md:pt-20">
        <div className="grid gap-10 md:grid-cols-[1fr_1.1fr] md:gap-14">
          <div>
            <p className="eyebrow">Delivery service in Los Cabos</p>
            <h2 className="mt-2 font-display text-3xl font-medium leading-tight text-brand-navy md:text-[40px]">
              Delivery in Cabo, <span className="italic text-gold-dark">all in one place.</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600">
              From groceries and cold beer to a birthday cake, medicine or dinner from your favorite restaurant, we deliver across Cabo San Lucas, San José del Cabo and the Tourist Corridor to villas, hotels and yachts.
            </p>
            <ul className="mt-6 flex flex-wrap gap-2.5">
              {[...deliveryPages.map((p) => ({ href: `/delivery/${p.slug}`, name: p.name })), ...conciergePages].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="inline-flex rounded-full border border-sand-dark bg-white px-4 py-2 text-sm font-medium text-brand-navy transition hover:border-gold hover:text-gold-dark">
                    {l.name}
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/delivery" className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-dark underline-offset-4 hover:text-brand-navy hover:underline">
              All delivery services in Cabo <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
          <div className="divide-y divide-sand-dark border-y border-sand-dark">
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
        </div>
      </section>
    </main>
  );
}
