"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { departments } from "@/config/store";
import { site } from "@/config/site";
import { useCart } from "./CartProvider";

export function Header() {
  const { count, ready } = useCart();
  const router = useRouter();
  const [q, setQ] = useState("");

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
        <Link href="/" className="shrink-0 text-lg font-extrabold tracking-tight text-brand-navy">
          {site.name}
        </Link>
        <form
          role="search"
          className="flex-1"
          onSubmit={(e) => {
            e.preventDefault();
            router.push(`/shop?q=${encodeURIComponent(q.trim())}`);
          }}
        >
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search tequila, avocados, sunscreen…"
            aria-label="Search products"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand-green"
          />
        </form>
        <Link
          href="/cart"
          className="relative shrink-0 rounded-lg bg-brand-navy px-4 py-2 text-sm font-semibold text-white"
          aria-label={`Cart, ${count} items`}
        >
          Cart
          {ready && count > 0 && (
            <span className="ml-2 rounded-full bg-brand-green px-2 py-0.5 text-xs">{count}</span>
          )}
        </Link>
      </div>
      <nav className="mx-auto flex max-w-6xl gap-5 overflow-x-auto px-4 pb-2 text-sm font-medium text-slate-600">
        {departments.map((d) => (
          <Link key={d.slug} href={`/shop?d=${d.slug}`} className="whitespace-nowrap hover:text-brand-green">
            {d.name}
          </Link>
        ))}
        <Link href="/medical" className="whitespace-nowrap hover:text-brand-green">
          Doctor & IV
        </Link>
      </nav>
    </header>
  );
}
