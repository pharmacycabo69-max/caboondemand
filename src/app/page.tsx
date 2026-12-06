import Link from "next/link";
import { departments, store } from "@/config/store";
import { site } from "@/config/site";
import { shelf } from "@/lib/catalog";
import { ProductCard } from "@/components/store/ProductCard";
import { ContactButton } from "@/components/ContactButton";

export default function StoreHome() {
  return (
    <main>
      <section className="bg-brand-navy text-white">
        <div className="mx-auto max-w-6xl px-4 py-14 md:py-20">
          <h1 className="max-w-3xl text-4xl font-extrabold leading-tight tracking-tight md:text-5xl">
            Everything for your Cabo stay, delivered to your villa.
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-slate-200">
            Groceries, wine & spirits, pharmacy, flowers, cakes and experiences. Delivered in {store.deliveryTime} across
            Los Cabos, {store.hours.toLowerCase()}.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/shop"
              className="inline-flex items-center justify-center rounded-xl bg-brand-green px-8 py-4 text-lg font-semibold text-white hover:bg-[#187058]"
            >
              Start shopping
            </Link>
            <ContactButton kind="whatsapp" label="Order on WhatsApp" message="Hi, I'd like to place a delivery order" variant="outline" className="sm:px-8 sm:py-4 sm:text-lg" />
          </div>
          <ul className="mt-8 flex flex-wrap gap-2 text-sm">
            {[`Minimum order $${store.minimumOrderCents / 100}`, "Prices in USD", "EN/ES", "Card or WhatsApp"].map((b) => (
              <li key={b} className="rounded-full border border-white/25 px-3 py-1 text-slate-100">{b}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-2xl font-bold text-brand-navy">Shop by department</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {departments.map((d) => (
            <Link key={d.slug} href={`/shop?d=${d.slug}`} className="rounded-xl border border-slate-200 p-5 hover:border-brand-green hover:shadow-sm">
              <span className="text-3xl" aria-hidden>{d.emoji}</span>
              <p className="mt-3 font-semibold text-brand-navy">{d.name}</p>
              <p className="mt-1 text-sm text-slate-600">{d.tagline}</p>
            </Link>
          ))}
        </div>
      </section>

      {departments.map((d) => {
        const items = shelf(d.slug, 5);
        if (!items.length) return null;
        return (
          <section key={d.slug} className="mx-auto max-w-6xl px-4 py-6">
            <div className="flex items-baseline justify-between">
              <h2 className="text-xl font-bold text-brand-navy">{d.name}</h2>
              <Link href={`/shop?d=${d.slug}`} className="text-sm font-semibold text-brand-green hover:underline">See all →</Link>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {items.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>
        );
      })}

      <section className="mx-auto mt-10 max-w-6xl px-4">
        <div className="rounded-2xl bg-brand-green/10 p-8 md:flex md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-brand-navy">Need a doctor, IV or prescription?</h2>
            <p className="mt-2 text-slate-700">Bilingual nurses and physicians at your villa, usually within the hour.</p>
          </div>
          <Link href="/medical" className="mt-4 inline-block rounded-xl bg-brand-navy px-6 py-3 font-semibold text-white md:mt-0">
            {site.name} Medical →
          </Link>
        </div>
      </section>
    </main>
  );
}
