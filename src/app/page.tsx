import Image from "next/image";
import Link from "next/link";
import { departments, store } from "@/config/store";
import { productsByIds, shelf } from "@/lib/catalog";
import { ContactButton } from "@/components/ContactButton";
import { SearchBox } from "@/components/store/SearchBox";
import { whatsappHref } from "@/lib/contact";
import { Shelf } from "@/components/store/Shelf";
import { SouvenirsSection } from "@/components/store/SouvenirsSection";
import { ArrowRightIcon, ChatIcon, ClockIcon, PinIcon, ShieldIcon } from "@/components/store/Icons";

const HERO = "/photos/hero-berries-v2.webp"; // Unsplash License, photo-1758652561808 (flipped, widened)

// Hero quick links: the breadth of what we deliver, beyond the catalog.
const everything = [
  { label: "Market", href: "/shop?d=groceries" },
  { label: "Wine & spirits", href: "/shop?d=liquor" },
  { label: "Meat cuts", href: `/shop?d=groceries&c=${store.meatCategory}` },
  { label: "Restaurants", href: "/restaurants" },
  { label: "Villa stocking", href: "/villa-stocking" },
  { label: "Doctor & IV", href: "/medical" },
  { label: "Pharmacy", href: "/shop?d=pharmacy" },
  { label: "Flowers & cakes", href: "/shop?d=celebrations" },
  { label: "Experiences", href: "/shop?d=experiences" },
  { label: "Engagement rings", href: "/engagement-rings" },
];

const shelfCopy: Record<string, string> = {
  liquor: "Tequila, wine and champagne, delivered cold",
  groceries: "Stock the villa before you arrive",
  celebrations: "Flowers, cakes and balloons for every occasion",
  pharmacy: "Sun care, OTC medicine and essentials",
  experiences: "Massage, live music and more, at your villa",
  home: "Ice, paper goods, beach gear and batteries",
};

export default function StoreHome() {
  const trust = [
    { icon: ClockIcon, title: store.deliveryTime, text: "Typical delivery time" },
    { icon: PinIcon, title: "All of Los Cabos", text: "Villas, condos, resorts & yachts" },
    { icon: ChatIcon, title: "Personal concierge", text: "English & Spanish on WhatsApp" },
    { icon: ShieldIcon, title: "Secure checkout", text: "Card via Stripe or pay on delivery" },
  ];

  return (
    <main>
      {/* Hero: "anything in Cabo, we've got it" — search first, then everything we offer. */}
      <section className="relative isolate bg-brand-navy text-white">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <Image src={HERO} alt="" fill priority sizes="100vw" quality={80} className="object-cover object-[88%_center] md:object-right" />
          <div className="absolute inset-0 bg-gradient-to-t from-brand-navy via-brand-navy/75 to-brand-navy/20 md:bg-gradient-to-r md:from-brand-navy/95 md:via-brand-navy/60 md:to-transparent" />
        </div>
        <div className="mx-auto flex min-h-[600px] max-w-6xl flex-col justify-end px-4 pb-12 pt-32 md:min-h-[660px] md:justify-center md:py-20">
          <div className="max-w-2xl">
            <p className="eyebrow !text-gold-light">Your concierge in Los Cabos</p>
            <h1 className="mt-5 font-display text-[44px] font-medium leading-[1.02] tracking-tight md:text-6xl lg:text-7xl">
              Anything in Cabo,
              <br />
              <span className="italic text-gold-light">delivered to you.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/80 md:text-lg">
              Groceries and fine wine, butcher&apos;s cuts, dinner from top restaurants, a doctor at your villa, private experiences, even a custom ring.{" "}
              <span className="text-white">If it&apos;s in Cabo, we&apos;ll get it.</span>
            </p>
            <div className="mt-8 max-w-xl">
              <SearchBox size="lg" placeholder="What do you need in Cabo?" />
            </div>
            <nav aria-label="Everything we deliver" className="no-scrollbar -mx-4 mt-5 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
              {everything.map((e) => (
                <Link
                  key={e.label}
                  href={e.href}
                  className="shrink-0 whitespace-nowrap rounded-full border border-white/25 bg-white/5 px-4 py-2 text-sm text-white/90 backdrop-blur-sm transition hover:border-gold-light hover:text-gold-light"
                >
                  {e.label}
                </Link>
              ))}
            </nav>
            <p className="mt-6 text-sm text-white/70">
              Can&apos;t find it?{" "}
              <a href={whatsappHref("Hi, I'm looking for something in Cabo: ")} target="_blank" rel="noopener noreferrer" className="font-semibold text-gold-light underline-offset-4 hover:underline">
                Tell us on WhatsApp and we&apos;ll find it for you
              </a>
              .
            </p>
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
              href={`/shop?d=${d.slug}`}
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

      {/* Villa stocking promo */}
      <section className="mx-auto max-w-6xl px-4 pt-14">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-sand px-6 py-8 lg:flex-row lg:items-center md:px-12 md:py-10">
          <div>
            <p className="eyebrow">Arriving soon?</p>
            <h2 className="mt-2 font-display text-2xl font-medium text-brand-navy md:text-3xl">Walk into a fully stocked villa.</h2>
            <p className="mt-2 max-w-lg text-sm text-slate-600">Send your list, pick your arrival time, and we&apos;ll have the fridge, bar and pantry ready before you land.</p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link href="/villa-stocking" className="inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-brand-navy px-7 font-semibold text-white transition hover:bg-brand-navy/90">
              Plan my arrival <ArrowRightIcon className="h-4 w-4" />
            </Link>
            <ContactButton kind="whatsapp" label="Send my list" message="Hi, I'd like to stock my villa before arrival" variant="card" className="h-12 whitespace-nowrap !rounded-full bg-white" />
          </div>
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
          .filter((d) => d.slug !== "home")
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
              ["Choose", "Browse 5,000+ products, or message your concierge on WhatsApp."],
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

      {/* Medical promo */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <Link href="/medical" className="group grid overflow-hidden rounded-3xl bg-brand-navy text-white md:grid-cols-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/photos/doctor.jpg" alt="Doctor arriving at a villa in Los Cabos" loading="lazy" className="h-56 w-full object-cover md:h-full" />
          <div className="p-7 md:p-12">
            <p className="eyebrow !text-gold-light">Cabo On Demand Medical</p>
            <h2 className="mt-3 font-display text-2xl font-medium md:text-4xl">A doctor, IV therapy or prescription, at your villa.</h2>
            <p className="mt-3 text-sm text-white/70">Bilingual nurses and physicians, usually within the hour, priced in USD up front.</p>
            <span className="mt-7 inline-flex h-12 items-center gap-2 rounded-full bg-gold px-6 font-semibold text-white transition group-hover:bg-gold-dark">
              Doctor & IV services <ArrowRightIcon className="h-4 w-4" />
            </span>
          </div>
        </Link>
      </section>
    </main>
  );
}
