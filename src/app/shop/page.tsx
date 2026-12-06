import type { Metadata } from "next";
import Link from "next/link";
import { departmentBySlug, departments, store, type DepartmentSlug } from "@/config/store";
import { departmentCategories, getCategory, searchProducts } from "@/lib/catalog";
import { ProductCard } from "@/components/store/ProductCard";

type SearchParams = Promise<{ d?: string; c?: string; q?: string; page?: string }>;

function parse(sp: Awaited<SearchParams>) {
  const dept = sp.d && sp.d in departmentBySlug ? (sp.d as DepartmentSlug) : undefined;
  const category = sp.c ? Number(sp.c) || undefined : undefined;
  const q = sp.q?.slice(0, 80).trim() || undefined;
  const page = Math.max(1, Number(sp.page) || 1);
  return { dept, category, q, page };
}

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const { dept, category } = parse(await searchParams);
  const name = category ? getCategory(category)?.name : dept ? departmentBySlug[dept].name : undefined;
  return { title: name ? `${name} delivery in Los Cabos` : "Shop", alternates: { canonical: "/shop" } };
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

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-wrap gap-2">
        <Link href={href({ q })} className={`rounded-full px-4 py-1.5 text-sm font-medium ${!dept ? "bg-brand-navy text-white" : "bg-slate-100 text-slate-700"}`}>
          All
        </Link>
        {departments.map((d) => (
          <Link
            key={d.slug}
            href={href({ d: d.slug, q })}
            className={`rounded-full px-4 py-1.5 text-sm font-medium ${dept === d.slug ? "bg-brand-navy text-white" : "bg-slate-100 text-slate-700"}`}
          >
            {d.name}
          </Link>
        ))}
      </div>

      {subcats.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {subcats.map((c) => (
            <Link
              key={c.id}
              href={href({ d: dept, c: c.id, q })}
              className={`rounded-full border px-3 py-1 text-xs font-medium ${category === c.id ? "border-brand-green bg-brand-green text-white" : "border-slate-300 text-slate-600"}`}
            >
              {c.name}
            </Link>
          ))}
        </div>
      )}

      <h1 className="mt-8 text-2xl font-bold text-brand-navy">
        {title}
        {q && <span className="font-normal text-slate-500"> · “{q}”</span>}
      </h1>
      <p className="mt-1 text-sm text-slate-500">{result.total} products</p>

      {result.items.length ? (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {result.items.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      ) : (
        <p className="mt-10 text-slate-600">
          No products found. Can’t find it? Message us on WhatsApp and we’ll source it for you.
        </p>
      )}

      {result.pages > 1 && (
        <nav className="mt-10 flex items-center justify-center gap-4 text-sm" aria-label="Pagination">
          {result.page > 1 && <Link className="font-semibold text-brand-green" href={href({ d: dept, c: category, q, page: result.page - 1 })}>← Previous</Link>}
          <span className="text-slate-500">Page {result.page} of {result.pages}</span>
          {result.page < result.pages && <Link className="font-semibold text-brand-green" href={href({ d: dept, c: category, q, page: result.page + 1 })}>Next →</Link>}
        </nav>
      )}
    </main>
  );
}
