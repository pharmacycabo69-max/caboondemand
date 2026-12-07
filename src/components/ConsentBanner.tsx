"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { OPEN_CONSENT_EVENT, readConsent, saveConsent, trackingConfigured, type Consent } from "@/lib/consent";

const copy = {
  en: {
    text: "We use cookies to measure visits and our ads. You choose: the site works the same either way.",
    more: "Privacy",
    accept: "Accept",
    decline: "Decline",
  },
  es: {
    text: "Usamos cookies para medir visitas y nuestros anuncios. Tú decides: el sitio funciona igual en ambos casos.",
    more: "Privacidad",
    accept: "Aceptar",
    decline: "Rechazar",
  },
};

/** Asks once for analytics/ads consent; reopened from the footer's "Cookie settings". */
export function ConsentBanner() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const t = copy[pathname.startsWith("/es") ? "es" : "en"];

  useEffect(() => {
    if (!trackingConfigured) return;
    if (!readConsent()) setOpen(true);
    const reopen = () => setOpen(true);
    window.addEventListener(OPEN_CONSENT_EVENT, reopen);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, reopen);
  }, []);

  if (!open) return null;
  const choose = (c: Consent) => {
    saveConsent(c);
    setOpen(false);
  };

  return (
    <div role="dialog" aria-live="polite" aria-label="Cookies" className="fixed inset-x-3 bottom-20 z-50 mx-auto max-w-xl rounded-2xl border border-sand-dark bg-white p-4 shadow-2xl shadow-brand-navy/20 md:bottom-6">
      <p className="text-sm leading-relaxed text-slate-700">
        {t.text}{" "}
        <Link href="/legal" className="font-semibold text-brand-navy underline underline-offset-2">{t.more}</Link>
      </p>
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={() => choose("denied")} className="h-10 flex-1 rounded-full border border-brand-navy/30 text-sm font-semibold text-brand-navy transition hover:bg-slate-50">
          {t.decline}
        </button>
        <button type="button" onClick={() => choose("granted")} className="h-10 flex-1 rounded-full bg-brand-navy text-sm font-semibold text-white transition hover:bg-brand-navy/90">
          {t.accept}
        </button>
      </div>
    </div>
  );
}
