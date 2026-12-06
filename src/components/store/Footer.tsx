import Link from "next/link";
import { site } from "@/config/site";
import { departments, store } from "@/config/store";
import { callHref, whatsappHref } from "@/lib/contact";

export function Footer() {
  return (
    <footer className="mt-16 bg-brand-navy text-slate-300">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 text-sm md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <p className="font-display text-2xl font-semibold text-white">
            Cabo <span className="text-brand-green">On Demand</span>
          </p>
          <p className="mt-3 max-w-xs leading-relaxed">
            Groceries, wine & spirits, pharmacy, celebrations and experiences delivered to your villa in Los Cabos.
          </p>
          <a
            href={whatsappHref("Hi, I have a question about an order")}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-brand-green px-5 py-2.5 font-semibold text-white hover:bg-brand-green-dark"
          >
            WhatsApp {site.phoneDisplay}
          </a>
        </div>
        <div>
          <p className="font-semibold text-white">Shop</p>
          <ul className="mt-3 space-y-2">
            {departments.map((d) => (
              <li key={d.slug}><Link className="hover:text-white" href={`/shop?d=${d.slug}`}>{d.name}</Link></li>
            ))}
            <li><Link className="hover:text-white" href="/medical">Doctor & IV</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-semibold text-white">Delivery</p>
          <ul className="mt-3 space-y-2">
            <li>{store.hours}</li>
            <li>Usually {store.deliveryTime}</li>
            <li>{store.zones.join(" · ")}</li>
          </ul>
        </div>
        <div>
          <p className="font-semibold text-white">Help</p>
          <ul className="mt-3 space-y-2">
            <li><a className="hover:text-white" href={callHref}>Call {site.phoneDisplay}</a></li>
            <li><Link className="hover:text-white" href="/legal">Legal & privacy</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-4 py-5 text-xs text-slate-400">
          © {new Date().getFullYear()} {site.name}. Alcohol sold only to adults {store.alcoholMinAge}+ with valid ID.
        </p>
      </div>
    </footer>
  );
}
