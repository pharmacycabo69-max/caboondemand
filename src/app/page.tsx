import Link from "next/link";
import { departments, store } from "@/config/store";
import { shelf } from "@/lib/catalog";
import { formatUSD } from "@/lib/money";
import { ContactButton } from "@/components/ContactButton";
import { Shelf } from "@/components/store/Shelf";
import { SouvenirsSection } from "@/components/store/SouvenirsSection";
import { ArrowRightIcon, ChatIcon, ClockIcon, PinIcon, ShieldIcon } from "@/components/store/Icons";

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
    { icon: ChatIcon, title: "English & Spanish", text: "Real people on WhatsApp" },
    { icon: ShieldIcon, title: "Secure checkout", text: "Card via Stripe or pay on delivery" },
  ];

  return (
    <main>
      {/* Hero */}
      <section className="relative overflow-hidden bg-sand">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 pb-10 pt-8 md:grid-cols-[1.1fr_1fr] md:gap-12 md:py-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-semibold text-brand-green shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-green" /> Open daily · {store.hours.split(",")[0]}
            </p>
            <h1 className="mt-5 font-display text-[40px] font-semibold leading-[1.05] tracking-tight text-brand-navy md:text-6xl">
              Your Cabo stay,
              <br />
              <span className="italic text-brand-green">delivered.</span>
            </h1>
            <p className="mt-4 max-w-md text-base leading-relaxed text-slate-600 md:text-lg">
              Groceries, wine & spirits, pharmacy, flowers and experiences brought to your villa in about an hour.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/shop"
                className="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-brand-navy px-8 text-base font-semibold text-white shadow-lg shadow-brand-navy/20 transition hover:bg-brand-navy/90"
              >
                Start shopping <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <ContactButton
                kind="whatsapp"
                label="Order on WhatsApp"
                message="Hi, I'd like to place a delivery order"
                variant="card"
                className="h-14 !rounded-full bg-white"
              />
            </div>
            <p className="mt-4 text-xs text-slate-500">Minimum order {formatUSD(store.minimumOrderCents)} · Prices in USD</p>
          </div>
          <div className="relative mx-auto w-full max-w-md md:max-w-none">
            <div className="absolute -inset-4 -z-0 rounded-[2.5rem] bg-gradient-to-br from-brand-green/15 via-transparent to-coral/15 blur-2xl" aria-hidden />
            <div className="relative overflow-hidden rounded-[2rem] shadow-2xl shadow-brand-navy/15 ring-1 ring-black/5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/products/21297.webp" alt="Margarita night bundle with tequila, mix, limes, chips, guacamole and Corona" className="aspect-[4/3.4] w-full object-cover" />
            </div>
            <div className="absolute -bottom-4 left-4 flex items-center gap-3 rounded-2xl bg-white p-3 pr-4 shadow-xl md:-left-8">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-green/10 text-brand-green"><ClockIcon /></span>
              <div className="text-sm">
                <p className="font-semibold text-brand-navy">{store.deliveryTime}</p>
                <p className="text-xs text-slate-500">to your door</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Departments */}
      <section className="mx-auto max-w-6xl px-4 pt-12">
        <h2 className="font-display text-2xl font-semibold text-brand-navy md:text-[28px]">Shop by department</h2>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-6">
          {departments.map((d) => (
            <Link
              key={d.slug}
              href={`/shop?d=${d.slug}`}
              className="group relative aspect-square overflow-hidden rounded-2xl bg-sand md:aspect-[3/4]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={d.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-navy/85 via-brand-navy/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-3.5 text-white md:p-4">
                <p className="font-display text-lg font-semibold leading-tight md:text-xl">{d.name}</p>
                <p className="mt-0.5 line-clamp-2 text-xs text-white/80">{d.tagline}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Trust strip */}
      <section className="mx-auto mt-10 max-w-6xl px-4">
        <ul className="grid grid-cols-2 gap-3 rounded-3xl border border-slate-200 p-4 md:grid-cols-4 md:gap-6 md:p-6">
          {trust.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sand text-brand-green"><Icon className="h-[18px] w-[18px]" /></span>
              <div>
                <p className="text-sm font-semibold text-brand-navy">{title}</p>
                <p className="text-xs text-slate-500">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Shelves */}
      <div className="mt-4">
        {departments
          .filter((d) => d.slug !== "home")
          .map((d) => (
            <Shelf key={d.slug} title={d.name} subtitle={shelfCopy[d.slug]} href={`/shop?d=${d.slug}`} products={shelf(d.slug, 5)} />
          ))}
      </div>

      <SouvenirsSection />

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="font-display text-2xl font-semibold text-brand-navy md:text-[28px]">How it works</h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            ["Fill your cart", "Browse 5,000+ products, or tell us what you need on WhatsApp."],
            ["Choose how to pay", "Pay securely by card, or send the order on WhatsApp and pay on delivery."],
            ["We deliver", `To your villa, condo, resort or yacht, usually in ${store.deliveryTime}.`],
          ].map(([t, d], i) => (
            <li key={t} className="rounded-3xl bg-sand p-6">
              <span className="font-display text-3xl font-semibold text-brand-green">0{i + 1}</span>
              <p className="mt-3 font-semibold text-brand-navy">{t}</p>
              <p className="mt-1 text-sm text-slate-600">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Medical promo */}
      <section className="mx-auto max-w-6xl px-4 pb-4">
        <Link href="/medical" className="group grid overflow-hidden rounded-3xl bg-brand-navy text-white md:grid-cols-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/photos/doctor.jpg" alt="Doctor arriving at a villa in Los Cabos" loading="lazy" className="h-52 w-full object-cover md:h-full" />
          <div className="p-6 md:p-10">
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-green">Cabo On Demand Medical</p>
            <h2 className="mt-2 font-display text-2xl font-semibold md:text-3xl">A doctor, IV therapy or prescription — at your villa.</h2>
            <p className="mt-3 text-sm text-slate-300">Bilingual nurses and physicians, usually within the hour, priced in USD up front.</p>
            <span className="mt-6 inline-flex items-center gap-2 font-semibold text-white group-hover:underline">
              Doctor & IV services <ArrowRightIcon className="h-4 w-4" />
            </span>
          </div>
        </Link>
      </section>
    </main>
  );
}
