"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import type { DepartmentSlug } from "@/config/store";
import { formatPrice } from "@/lib/money";
import { AddToCartButton } from "./AddToCartButton";
import { ProductImage } from "./ProductArt";
import { track } from "@/lib/analytics";
import { ArrowRightIcon, SearchIcon } from "./Icons";

type Hit = {
  id: number;
  slug: string;
  name: string;
  price: number;
  image: string | null;
  department: DepartmentSlug;
  purchasable: boolean;
};

const POPULAR = ["Tequila", "Beer", "Bag of ice", "Sunscreen", "Champagne", "Avocado"];

/** Header search: results (with one-tap add to cart) appear while typing. */
export function SearchBox({
  autoFocus = false,
  onDone,
  size = "md",
  placeholder = "Search tequila, ice, sunscreen…",
}: {
  autoFocus?: boolean;
  onDone?: () => void;
  size?: "md" | "lg";
  placeholder?: string;
}) {
  const lg = size === "lg";
  const router = useRouter();
  const listId = useId();
  const boxRef = useRef<HTMLDivElement>(null);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ q: string; total: number; items: Hit[]; corrected?: string }>({ q: "", total: 0, items: [] });
  const term = q.trim();

  // Debounced fetch; stale responses are ignored.
  useEffect(() => {
    if (term.length < 2) return;
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(term)}`, { signal: ctrl.signal });
        const data = await res.json();
        setResult({ q: term, ...data });
      } catch {
        /* aborted or offline: keep the last results */
      } finally {
        if (!ctrl.signal.aborted) setLoading(false);
      }
    }, 160);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [term]);

  // Close when clicking outside.
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const go = (query: string) => {
    setOpen(false);
    track.search(query.trim());
    router.push(`/shop?q=${encodeURIComponent(query.trim())}`);
    onDone?.();
  };
  const showResults = term.length >= 2 && result.q.length > 0;

  return (
    <div ref={boxRef} className="relative w-full">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (term) go(term);
        }}
      >
        <SearchIcon className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-slate-400 ${lg ? "left-5 h-5 w-5" : "left-3.5 h-4 w-4"}`} />
        <input
          type="search"
          value={q}
          autoFocus={autoFocus}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
          placeholder={placeholder}
          aria-label="Search products"
          role="combobox"
          aria-autocomplete="list"
          aria-controls={open ? listId : undefined}
          aria-expanded={open}
          autoComplete="off"
          enterKeyHint="search"
          className={`w-full rounded-full border outline-none transition focus:border-gold focus:bg-white focus:ring-2 focus:ring-gold/20 ${
            lg
              ? "border-white/20 bg-white py-4 pl-14 pr-5 text-base text-brand-navy shadow-2xl shadow-black/30 placeholder:text-slate-400 md:text-lg"
              : "border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-base md:text-sm"
          }`}
        />
      </form>

      {open && (
        <div
          id={listId}
          className="absolute inset-x-0 top-full z-50 mt-2 max-h-[70vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-2 text-left text-ink shadow-2xl shadow-brand-navy/15"
        >
          {!showResults ? (
            <div className="p-2">
              <p className="eyebrow mb-2">Popular right now</p>
              <div className="flex flex-wrap gap-2">
                {POPULAR.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => go(p)}
                    className="rounded-full border border-sand-dark px-3 py-1.5 text-sm text-slate-700 hover:border-gold hover:text-brand-navy"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          ) : result.items.length === 0 ? (
            <p className="p-3 text-sm text-slate-500">
              {loading ? "Searching…" : <>No matches for “{term}”. Try another word, or ask us on WhatsApp — we can usually get it.</>}
            </p>
          ) : (
            <>
              {result.corrected && <p className="px-2 pb-1 pt-1 text-xs text-slate-500">Showing results for “{result.corrected}”</p>}
              <ul className={loading ? "opacity-60" : ""}>
                {result.items.map((p) => (
                  <li key={p.id} className="flex items-center gap-3 rounded-xl p-2 hover:bg-ivory">
                    <Link href={`/product/${p.slug}`} onClick={() => { setOpen(false); onDone?.(); }} className="flex min-w-0 flex-1 items-center gap-3">
                      <span className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-ivory ring-1 ring-sand-dark/70">
                        <ProductImage src={p.image} name={p.name} dept={p.department} size="thumb" imgClassName="h-full w-full object-contain p-1 mix-blend-multiply" />
                      </span>
                      <span className="min-w-0">
                        <span className="line-clamp-2 text-sm leading-snug text-brand-navy">{p.name}</span>
                        <span className="text-sm font-semibold text-brand-navy">{p.price > 0 ? formatPrice(p.price) : "Price on request"}</span>
                      </span>
                    </Link>
                    {p.purchasable && (
                      <div className="w-[104px] shrink-0">
                        <AddToCartButton item={{ id: p.id, slug: p.slug, name: p.name, price: p.price, image: p.image, department: p.department }} />
                      </div>
                    )}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => go(term)}
                className="mt-1 flex w-full items-center justify-center gap-1.5 rounded-xl bg-sand py-3 text-sm font-semibold text-brand-navy hover:bg-sand-dark"
              >
                See all {result.total} results <ArrowRightIcon className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
