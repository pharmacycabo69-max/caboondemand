import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deliveryPageBySlug, deliveryPages, conciergePages } from "@/config/delivery-pages";
import { store } from "@/config/store";
import { shelf, stockedDepartments } from "@/lib/catalog";
import { whatsappHref } from "@/lib/contact";
import { breadcrumbs, faqPage, jsonLd, service } from "@/lib/seo";
import { Shelf } from "@/components/store/Shelf";
import { ArrowRightIcon, ChatIcon, CheckIcon, ClockIcon, PinIcon } from "@/components/store/Icons";

type Params = Promise<{ slug: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return deliveryPages.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const page = deliveryPageBySlug[(await params).slug];
  if (!page) return {};
  const path = `/delivery/${page.slug}`;
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: path },
    openGraph: { title: page.title, description: page.description, url: path, images: [{ url: page.image, alt: page.imageAlt }] },
  };
}

const usd = (cents: number) => "$" + cents / 100;

export default async function DeliveryLanding({ params }: { params: Params }) {
  const page = deliveryPageBySlug[(await params).slug];
  if (!page) notFound();
  const path = `/delivery/${page.slug}`;
  const shopHref = `/shop?d=${page.dept}`;
  const canShop = stockedDepartments().has(page.dept);
  const listMessage = `Hi, I'd like ${page.name.toLowerCase()} in Cabo. Here is my list:`;
  const others = deliveryPages.filter((p) => p.slug !== page.slug);

  const facts = [
    { icon: ClockIcon, title: `Usually ${store.deliveryTime}`, text: store.hours },
    { icon: PinIcon, title: "All of Los Cabos", text: store.zones.join(" · ") },
    { icon: CheckIcon, title: `Free delivery over ${usd(store.freeDeliveryFromCents)}`, text: `${usd(store.deliveryFeeCents)} delivery on smaller orders` },
    { icon: ChatIcon, title: "English & Spanish", text: "Your concierge on WhatsApp" },
  ];

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(
            service(`${page.name} in Cabo San Lucas and San José del Cabo`, page.description, path),
            faqPage(page.faqs),
            breadcrumbs([
              { name: "Home", path: "/" },
              { name: "Delivery in Cabo", path: "/delivery" },
              { name: page.name, path },
            ]),
          ),
        }}
      />

      {/* Hero */}
      <section className="bg-brand-navy text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-12 md:grid-cols-[1.25fr_1fr] md:py-16">
          <div>
            <nav aria-label="Breadcrumb" className="text-xs text-white/50">
              <Link href="/" className="hover:text-white">Home</Link> <span aria-hidden>/</span>{" "}
              <Link href="/delivery" className="hover:text-white">Delivery in Cabo</Link>
            </nav>
            <h1 className="mt-4 font-display text-[40px] font-medium leading-[1.05] tracking-tight md:text-[56px]">
              {page.h1} <span className="italic text-gold-light">{page.h1Accent}</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/75 md:text-lg">{page.intro}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              {canShop ? (
                <Link href={shopHref} className="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-gold px-8 font-semibold text-white transition hover:bg-gold-dark">
                  Shop now <ArrowRightIcon className="h-4 w-4" />
                </Link>
              ) : (
                <a
                  href={whatsappHref(listMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-gold px-8 font-semibold text-white transition hover:bg-gold-dark"
                >
                  Send us your list <ArrowRightIcon className="h-4 w-4" />
                </a>
              )}
              <a
                href={canShop ? whatsappHref(listMessage) : "/delivery"}
                {...(canShop ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="inline-flex h-14 items-center justify-center rounded-full border border-white/40 px-7 font-semibold text-white transition hover:bg-white/10"
              >
                {canShop ? "Order on WhatsApp" : "All delivery services"}
              </a>
            </div>
          </div>
          <div className="relative hidden aspect-square overflow-hidden rounded-3xl bg-white md:block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={page.image} alt={page.imageAlt} className="h-full w-full object-cover" />
          </div>
        </div>
      </section>

      {/* Facts */}
      <section className="border-b border-sand-dark bg-ivory">
        <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-8 md:grid-cols-4">
          {facts.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex gap-3">
              <Icon className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
              <div>
                <p className="text-sm font-semibold text-brand-navy">{title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* What we deliver */}
      <section className="mx-auto max-w-6xl px-4 pt-14">
        <p className="eyebrow">What we deliver</p>
        <h2 className="mt-2 font-display text-3xl font-medium text-brand-navy md:text-[40px]">{page.name} in Cabo San Lucas &amp; San José del Cabo</h2>
        <ul className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3">
          {page.items.map((it) => (
            <li key={it} className="flex items-center gap-2.5 rounded-2xl border border-sand-dark bg-white px-4 py-3.5 text-sm font-medium text-brand-navy">
              <CheckIcon className="h-4 w-4 shrink-0 text-gold" /> {it}
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-4">
        <Shelf title="Popular right now" subtitle="Order online" href={shopHref} products={shelf(page.dept, 10)} />
      </div>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-4 py-12">
        <h2 className="text-center font-display text-3xl font-medium text-brand-navy md:text-[40px]">Questions</h2>
        <div className="mt-8 divide-y divide-sand-dark border-y border-sand-dark">
          {page.faqs.map((f) => (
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

      {/* More delivery in Cabo */}
      <section className="mx-auto max-w-6xl px-4 pb-4">
        <h2 className="font-display text-2xl font-medium text-brand-navy md:text-3xl">More delivery in Cabo</h2>
        <ul className="mt-5 flex flex-wrap gap-2.5">
          {[...others.map((p) => ({ href: `/delivery/${p.slug}`, name: p.name })), ...conciergePages].map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="inline-flex rounded-full border border-sand-dark bg-white px-4 py-2 text-sm font-medium text-brand-navy transition hover:border-gold hover:text-gold-dark">
                {l.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
