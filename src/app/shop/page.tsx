import type { Metadata } from "next";
import Link from "next/link";
import { departmentBySlug, departments, store, type DepartmentSlug } from "@/config/store";
import { departmentCategories, getCategory, searchProducts } from "@/lib/catalog";
import { fitDescription, pageTitle } from "@/lib/seo-text";
import { ProductCard } from "@/components/store/ProductCard";
import { ExperienceBanner } from "@/components/store/ExperienceBanner";
import { ContactButton } from "@/components/ContactButton";
import { deliveryPageForDept } from "@/config/delivery-pages";
import { isSensitiveDept, SENSITIVE_ATTR } from "@/lib/sensitive";
import { TrackSearch, TrackViewItemList } from "@/components/analytics/TrackEvents";

type SearchParams = Promise<{ d?: string; c?: string; q?: string; page?: string }>;

function parse(sp: Awaited<SearchParams>) {
  const dept = sp.d && sp.d in departmentBySlug ? (sp.d as DepartmentSlug) : undefined;
  const category = sp.c ? Number(sp.c) || undefined : undefined;
  const q = sp.q?.slice(0, 80).trim() || undefined;
  const page = Math.max(1, Number(sp.page) || 1);
  return { dept, category, q, page };
}

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const { dept, category, q } = parse(await searchParams);
  // Empty listings (no approved products yet) stay out of the index.
  const empty = searchProducts({ dept, category, q, page: 1, pageSize: 1 }).total === 0;
  const name = category ? getCategory(category)?.name : dept ? departmentBySlug[dept].name : undefined;
  // Experiences are booked, not delivered.
  if (dept === "experiences") {
    return {
      title: pageTitle(`${name} in Los Cabos | Proposals, Photoshoots & Ranch Events`, `${name} in Los Cabos`),
      description: "Villa, beach and ranch proposals, beach horse photoshoots, anniversary dinners and ranch events in Los Cabos with Cabo Surprise. Book on WhatsApp.",
      alternates: { canonical: category ? "/shop" : "/shop?d=experiences" },
      ...(empty || q ? { robots: { index: false, follow: true } } : {}),
    };
  }
  const catName = category ? getCategory(category)?.name : undefined;
  const total = searchProducts({ dept, category, page: 1, pageSize: 1 }).total;
  const description = catName && dept
    ? `${catName} delivery in Cabo San Lucas and San José del Cabo: ${total.toLocaleString("en-US")} options from our ${departmentBySlug[dept].name.toLowerCase()} selection, delivered to your villa, hotel or yacht.`
    : dept && !category
    ? `${departmentBySlug[dept].name} delivery in Cabo San Lucas and San José del Cabo: ${departmentBySlug[dept].tagline.toLowerCase()}, delivered to your villa, hotel or yacht.`
    : "Shop 7,000+ products for delivery in Cabo San Lucas and San José del Cabo: groceries, alcohol, pharmacy, flowers, cakes and villa essentials.";
  return {
    title: name ? pageTitle(`${name} delivery in Los Cabos`, `${name} delivery in Cabo`) : "Shop delivery in Los Cabos",
    description: fitDescription(description),
    // Department and subcategory listings are their own pages; extra filters and pages point to them.
    alternates: { canonical: dept ? (category ? `/shop?d=${dept}&c=${category}` : `/shop?d=${dept}`) : "/shop" },
    ...(empty || q ? { robots: { index: false, follow: true } } : {}),
  };
}

function href(params: { d?: string; c?: number; q?: string; page?: number }) {
  const sp = new URLSearchParams();
  if (params.d) sp.set("d", params.d);
  if (params.c) sp.set("c", String(params.c));
  if (params.q) sp.set("q", params.q);
  if (params.page && params.page > 1) sp.set("page", String(params.page));
  const s = sp.toString();
  return s ? `/shop?${s}` : "/shop";
}

export default async function ShopPage({ searchParams }: { searchParams: SearchParams }) {
  const { dept, category, q, page } = parse(await searchParams);
  const result = searchProducts({ dept, category, q, page, pageSize: store.pageSize });
  const subcats = dept ? departmentCategories(dept) : [];
  const title = category ? getCategory(category)?.name : dept ? departmentBySlug[dept].name : "All products";

  const deptInfo = dept ? departmentBySlug[dept] : undefined;
  const landing = dept ? deliveryPageForDept(dept) : undefined;
  // Pharmacy listings and searches that find pharmacy items are health-related: keep them out of ads.
  const sensitive = isSensitiveDept(dept) || (Boolean(q) && result.items.some((p) => isSensitiveDept(p.department)));
  const chip = (on: boolean) =>
    `whitespace-nowrap rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
      on ? "border-brand-navy bg-brand-navy text-white" : "border-slate-200 bg-white text-slate-600 hover:border-slate-400"
    }`;

  return (
    <main>
      {sensitive && <div {...{ [SENSITIVE_ATTR]: "" }} hidden />}
      {q && <TrackSearch key={q} term={q} sensitive={sensitive} />}
      <TrackViewItemList
        key={`${q ?? ""}|${dept ?? ""}|${category ?? ""}|${page}`}
        listName={q ? "search" : sensitive ? "pharmacy" : (title ?? "shop")}
        items={result.items.slice(0, 20).map((p) => ({ id: p.id, name: p.name, price: p.price, department: p.department }))}
      />
      <section className="relative isolate overflow-hidden bg-brand-navy text-white">
        {deptInfo && !q && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={deptInfo.image} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-navy via-brand-navy/80 to-brand-navy/30" />
          </>
        )}
        <div className={`mx-auto max-w-6xl px-4 ${deptInfo && !q ? "py-12 md:py-20" : "py-9 md:py-12"}`}>
          <p className="eyebrow !text-gold-light">{deptInfo ? "Department" : "Shop"}</p>
          <h1 className="mt-2 font-display text-[34px] font-medium leading-tight md:text-5xl">
            {title}
            {q && <span className="font-sans text-xl font-normal text-white/50"> · “{q}”</span>}
          </h1>
          <p className="mt-2 text-sm text-white/75">
            {deptInfo && !category ? `${deptInfo.tagline} · ` : ""}
            {result.total.toLocaleString("en-US")} products
            {result.corrected && <> · showing results for “{result.corrected}”</>}
          </p>
        </div>
      </section>

      <div className="sticky top-[108px] z-30 border-b border-slate-100 bg-white/95 backdrop-blur md:top-[116px]">
        <div className="no-scrollbar mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 py-3">
          {subcats.length > 0 ? (
            <>
              <Link href={href({ d: dept, q })} className={chip(!category)}>All {deptInfo?.name}</Link>
              {subcats.map((c) => (
                <Link key={c.id} href={href({ d: dept, c: c.id, q })} className={chip(category === c.id)}>
                  {c.name}
                </Link>
              ))}
            </>
          ) : (
            <>
              <Link href={href({ q })} className={chip(!dept)}>All</Link>
              {departments.map((d) => (
                <Link key={d.slug} href={href({ d: d.slug, q })} className={chip(dept === d.slug)}>
                  {d.name}
                </Link>
              ))}
            </>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-6">
        {result.items.length && dept === "experiences" ? (
          <div className="space-y-6 md:space-y-8">
            {result.items.map((p, i) => <ExperienceBanner key={p.id} product={p} priority={i < 2} />)}
          </div>
        ) : result.items.length ? (
          <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 md:gap-x-5 lg:grid-cols-4 xl:grid-cols-5">
            {result.items.map((p, i) => <ProductCard key={p.id} product={p} priority={i < 4} />)}
          </div>
        ) : (
          <div className="mx-auto max-w-md py-16 text-center">
            <p className="font-display text-2xl font-medium text-brand-navy">{q ? "Nothing found" : "Order this by message"}</p>
            <p className="mt-2 text-slate-600">
              {q
                ? "Can’t find it? Message us on WhatsApp and we’ll source it for you."
                : "We’re moving this section to our own catalog. Send us your list on WhatsApp and we’ll shop it and deliver it to your villa or hotel."}
            </p>
            <ContactButton kind="whatsapp" label="Ask on WhatsApp" message={`Hi, I'm looking for: ${q ?? ""}`} className="mt-6 !rounded-full" />
          </div>
        )}

        {result.pages > 1 && (
          <nav className="mt-12 flex items-center justify-center gap-3 text-sm" aria-label="Pagination">
            {result.page > 1 ? (
              <Link className="rounded-full border border-slate-300 px-5 py-2.5 font-semibold text-brand-navy hover:border-brand-navy" href={href({ d: dept, c: category, q, page: result.page - 1 })}>← Previous</Link>
            ) : <span className="w-[104px]" />}
            <span className="px-2 text-slate-500">{result.page} / {result.pages}</span>
            {result.page < result.pages ? (
              <Link className="rounded-full bg-brand-navy px-5 py-2.5 font-semibold text-white hover:bg-brand-navy/90" href={href({ d: dept, c: category, q, page: result.page + 1 })}>Next →</Link>
            ) : <span className="w-[88px]" />}
          </nav>
        )}

        {landing && !q && (
          <aside className="mt-14 rounded-3xl bg-sand/60 p-6 md:p-8">
            <h2 className="font-display text-2xl font-medium text-brand-navy">{landing.name} in Cabo</h2>
            <p className="mt-2 max-w-2xl leading-relaxed text-slate-600">{landing.intro}</p>
            <Link href={`/delivery/${landing.slug}`} className="mt-4 inline-block font-semibold text-brand-navy underline decoration-gold underline-offset-4 hover:text-gold-dark">
              How {landing.name.toLowerCase()} works →
            </Link>
          </aside>
        )}
      </div>
    </main>
  );
}
