"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { departments, store } from "@/config/store";
import { formatPrice } from "@/lib/money";
import { site } from "@/config/site";
import { useCart } from "./CartProvider";
import { SearchBox } from "./SearchBox";
import { BagIcon, SearchIcon } from "./Icons";
import { languageTwins } from "@/lib/delivery-i18n";

type NavProps = { deptHrefs: Record<string, string>; showMeatCuts: boolean };

/** EN/ES link on pages that exist in both languages. */
function LanguageSwitch() {
  const pathname = usePathname();
  const twin = languageTwins[pathname];
  if (!twin) return null;
  const toEs = pathname === twin.en;
  return (
    <Link
      href={toEs ? twin.es : twin.en}
      hrefLang={toEs ? "es" : "en"}
      lang={toEs ? "es" : "en"}
      className="rounded-full border border-sand-dark px-3 py-1.5 text-xs font-semibold tracking-wide text-brand-navy transition hover:border-gold hover:text-gold-dark"
      aria-label={toEs ? "Ver en español" : "View in English"}
    >
      {toEs ? "ES" : "EN"}
    </Link>
  );
}

function DepartmentNav({ deptHrefs, showMeatCuts }: NavProps) {
  const pathname = usePathname();
  const params = useSearchParams();
  const active = pathname === "/shop" ? params.get("d") : pathname === "/medical" ? "medical" : null;
  const chip = (on: boolean) =>
    `whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
      on ? "bg-brand-navy text-white" : "border border-sand-dark bg-white text-slate-700 hover:border-gold/60 hover:text-brand-navy"
    }`;
  return (
    <nav aria-label="Departments" className="no-scrollbar mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 pb-3">
      {departments.map((d) => (
        <Link key={d.slug} href={deptHrefs[d.slug] ?? `/shop?d=${d.slug}`} className={chip(active === d.slug)}>
          {d.name}
        </Link>
      ))}
      <Link href="/villa-stocking" className={chip(pathname === "/villa-stocking")}>
        Villa stocking
      </Link>
      <Link href="/restaurants" className={chip(pathname === "/restaurants")}>
        Restaurants
      </Link>
      {showMeatCuts && (
        <Link href={`/shop?d=groceries&c=${store.meatCategory}`} className={chip(pathname === "/shop" && params.get("c") === String(store.meatCategory))}>
          Meat cuts
        </Link>
      )}
      <Link href="/engagement-rings" className={chip(pathname === "/engagement-rings")}>
        Engagement rings
      </Link>
      <Link href="/medical" className={chip(active === "medical")}>
        Doctor & IV
      </Link>
    </nav>
  );
}

export function Header(nav: NavProps) {
  const { count, ready } = useCart();
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  // Publish the height of the announcement bar + header as --chrome-h, so the home hero
  // can fill exactly the rest of the screen whatever the font size or browser zoom.
  useEffect(() => {
    const bar = barRef.current;
    const header = headerRef.current;
    if (!bar || !header) return;
    const update = () =>
      document.documentElement.style.setProperty("--chrome-h", `${bar.offsetHeight + header.offsetHeight}px`);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(bar);
    ro.observe(header);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
    <div ref={barRef} className="bg-brand-navy px-4 py-2 text-center text-[11px] font-medium uppercase tracking-[0.14em] text-gold-light">
      Free delivery over {formatPrice(store.freeDeliveryFromCents)} <span className="mx-1.5 text-white/30">·</span> <span className="hidden sm:inline">Delivered across Los Cabos in </span>{store.deliveryTime}
    </div>
    <header ref={headerRef} className={`sticky top-0 z-40 bg-white/95 backdrop-blur-md transition-shadow ${scrolled ? "shadow-[0_1px_0_rgba(15,35,65,0.08),0_8px_24px_-12px_rgba(15,35,65,0.15)]" : ""}`}>
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 md:gap-6">
        <Link href="/" className="shrink-0 leading-none" aria-label={`${site.name} home`}>
          <span className="font-display text-[22px] font-medium tracking-tight text-brand-navy">
            Cabo <span className="italic text-gold-dark">On Demand</span>
          </span>
        </Link>
        <div className="hidden flex-1 md:block">
          <SearchBox />
        </div>
        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <LanguageSwitch />
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            className="rounded-full p-2.5 text-brand-navy hover:bg-slate-100 md:hidden"
            aria-label="Search"
            aria-expanded={searchOpen}
          >
            <SearchIcon />
          </button>
          <Link
            href="/cart"
            className="relative rounded-full p-2.5 text-brand-navy hover:bg-slate-100 md:flex md:items-center md:gap-2 md:bg-brand-navy md:px-4 md:text-white md:hover:bg-brand-navy/90"
            aria-label={`Cart, ${count} items`}
          >
            <BagIcon />
            <span className="hidden text-sm font-semibold md:inline">Cart</span>
            {ready && count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold-dark px-1 text-[11px] font-bold text-white md:static md:bg-white md:text-brand-navy">
                {count}
              </span>
            )}
          </Link>
        </div>
      </div>
      {searchOpen && (
        <div className="px-4 pb-3 md:hidden">
          <SearchBox autoFocus onDone={() => setSearchOpen(false)} />
        </div>
      )}
      <Suspense fallback={<div className="h-11" />}>
        <DepartmentNav {...nav} />
      </Suspense>
    </header>
    </>
  );
}
