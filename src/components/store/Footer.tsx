import Link from "next/link";
import { site } from "@/config/site";
import { store } from "@/config/store";
import { deliveryPages } from "@/config/delivery-pages";
import { callHref, whatsappHref } from "@/lib/contact";
import { CookieSettingsButton } from "@/components/CookieSettingsButton";

const services = [
  { label: "Villa stocking", href: "/villa-stocking" },
  { label: "Restaurants", href: "/restaurants" },
  { label: "Doctor & IV", href: "/medical" },
  { label: "Engagement rings", href: "/engagement-rings" },
];

export function Footer() {
  return (
    <footer className="mt-16 bg-brand-navy text-slate-300">
      {/* Concierge call to action */}
      <div className="border-b border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-12 md:flex-row md:items-center md:py-14">
          <div>
            <p className="eyebrow !text-gold-light">Can&apos;t find it?</p>
            <p className="mt-3 font-display text-3xl font-medium leading-tight text-white md:text-4xl">
              If it&apos;s in Cabo, <span className="italic text-gold-light">we&apos;ll get it.</span>
            </p>
          </div>
          <a
            href={whatsappHref("Hi, I'm looking for something in Cabo")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 items-center gap-2 whitespace-nowrap rounded-full bg-gold-dark px-7 font-semibold text-white transition hover:bg-[#7a5d33]"
          >
            Message your concierge
          </a>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 text-sm sm:grid-cols-2 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <p className="font-display text-2xl text-white">
            Cabo <span className="italic text-gold-light">On Demand</span>
          </p>
          <p className="mt-3 max-w-xs leading-relaxed text-slate-400">
            Market, wine &amp; spirits, pharmacy, restaurants, celebrations and experiences, delivered to your villa in Los Cabos.
          </p>
          <ul className="mt-5 space-y-1.5 text-slate-400">
            <li>{store.hours}</li>
            <li>Usually {store.deliveryTime}</li>
            <li>{store.zones.join(" · ")}</li>
          </ul>
        </div>
        <FooterList title="Delivery in Cabo">
          {deliveryPages.map((p) => (
            <li key={p.slug}><Link className="transition hover:text-gold-light" href={`/delivery/${p.slug}`}>{p.name}</Link></li>
          ))}
          <li><Link className="transition hover:text-gold-light" href="/delivery">All delivery services</Link></li>
          <li><Link className="transition hover:text-gold-light" href="/es/delivery" hrefLang="es" lang="es">Servicio a domicilio (español)</Link></li>
        </FooterList>
        <FooterList title="Concierge">
          {services.map((s) => (
            <li key={s.href}><Link className="transition hover:text-gold-light" href={s.href}>{s.label}</Link></li>
          ))}
        </FooterList>
        <FooterList title="Help">
          <li>
            <a className="transition hover:text-gold-light" href={whatsappHref("Hi, I have a question about an order")} target="_blank" rel="noopener noreferrer">
              WhatsApp {site.phoneDisplay}
            </a>
          </li>
          <li><a className="transition hover:text-gold-light" href={callHref}>Call {site.phoneDisplay}</a></li>
          <li><Link className="transition hover:text-gold-light" href="/legal">Legal &amp; privacy</Link></li>
          <li><CookieSettingsButton className="transition hover:text-gold-light" /></li>
        </FooterList>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-4 py-5 text-xs text-slate-400">
          © {new Date().getFullYear()} {site.name}. Alcohol sold only to adults {store.alcoholMinAge}+ with valid ID.
        </p>
      </div>
    </footer>
  );
}

function FooterList({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-light">{title}</p>
      <ul className="mt-4 space-y-2.5">{children}</ul>
    </div>
  );
}
