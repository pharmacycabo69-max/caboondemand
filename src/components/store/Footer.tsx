import Link from "next/link";
import { site } from "@/config/site";
import { store } from "@/config/store";
import { callHref, whatsappHref } from "@/lib/contact";

export function Footer() {
  return (
    <footer className="mt-16 bg-brand-navy text-slate-200">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 text-sm md:grid-cols-3">
        <div>
          <p className="text-base font-bold text-white">{site.name}</p>
          <p className="mt-2">Groceries, wine & spirits, pharmacy, celebrations and experiences delivered to your villa in Los Cabos.</p>
        </div>
        <div>
          <p className="font-semibold text-white">Delivery</p>
          <p className="mt-2">{store.hours}</p>
          <p>Usually {store.deliveryTime}</p>
          <p className="mt-2">{store.zones.join(" · ")}</p>
        </div>
        <div>
          <p className="font-semibold text-white">Contact</p>
          <p className="mt-2">
            <a className="underline" href={whatsappHref("Hi, I have a question about an order")} target="_blank" rel="noopener noreferrer">
              WhatsApp {site.phoneDisplay}
            </a>
          </p>
          <p>
            <a className="underline" href={callHref}>Call {site.phoneDisplay}</a>
          </p>
          <p className="mt-2">
            <Link className="underline" href="/legal">Legal & privacy</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
