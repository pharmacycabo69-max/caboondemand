"use client";

import Script from "next/script";
import { Suspense, useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { captureAttribution } from "@/lib/contact";
import { CONSENT_CHANGED_EVENT, CONSENT_KEY, readConsent, type Consent } from "@/lib/consent";
import { pageViewParams, SENSITIVE_ATTR } from "@/lib/sensitive";

const META_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID;
const ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID;
const GA4_ID = process.env.NEXT_PUBLIC_GA4_ID;
const TAG_ID = GA4_ID || ADS_ID;

export function Tracking() {
  const [consent, setConsent] = useState<Consent | null>(null);

  useEffect(() => captureAttribution(), []);
  useEffect(() => {
    setConsent(readConsent());
    const onChange = (e: Event) => setConsent((e as CustomEvent<Consent>).detail);
    window.addEventListener(CONSENT_CHANGED_EVENT, onChange);
    return () => window.removeEventListener(CONSENT_CHANGED_EVENT, onChange);
  }, []);

  return (
    <>
      <Suspense fallback={null}>
        <PageViews />
      </Suspense>
      {/* Meta has no consent mode equivalent here: the pixel only loads after the visitor accepts.
          Its automatic page views are off; PageViews sends them, skipping health pages. */}
      {META_ID && consent === "granted" && (
        <Script id="meta-pixel" strategy="lazyOnload">{`
          !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
          fbq.disablePushState=true;fbq('set','autoConfig',false,'${META_ID}');fbq('init','${META_ID}');
        `}</Script>
      )}
      {TAG_ID && (
        <>
          {/* Consent Mode v2: denied by default, then the stored choice, before any config. */}
          <Script id="google-tag" strategy="afterInteractive">{`
            window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}
            window.gtag=gtag;
            gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',wait_for_update:500});
            gtag('set','ads_data_redaction',true);
            try{if(localStorage.getItem('${CONSENT_KEY}')==='granted'){gtag('consent','update',{ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted',analytics_storage:'granted'});}}catch(e){}
            gtag('js',new Date());
            ${GA4_ID ? `gtag('config','${GA4_ID}',{send_page_view:false});` : ""}
            ${ADS_ID ? `gtag('config','${ADS_ID}',{send_page_view:false});` : ""}
          `}</Script>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${TAG_ID}`} strategy="afterInteractive" />
        </>
      )}
    </>
  );
}

/**
 * One page view per navigation, sent by hand so health pages can be kept generic:
 * GA4 gets "/health" for them, Google Ads and Meta get nothing. Search terms are
 * dropped from every URL (the search event carries them, redacted when health-related).
 */
function PageViews() {
  const pathname = usePathname();
  const search = useSearchParams().toString();

  useEffect(() => {
    if (!TAG_ID && !META_ID) return;
    // The admin shows customer data: never measured.
    if (pathname === "/admin" || pathname.startsWith("/admin/")) return;
    let tries = 0;
    let timer: ReturnType<typeof setTimeout>;
    const send = () => {
      // Tags load after hydration: wait for them (up to ~10 s) so consent defaults go first.
      const ready = (!TAG_ID || window.gtag) && (!META_ID || readConsent() !== "granted" || window.fbq);
      if (!ready && tries++ < 40) {
        timer = setTimeout(send, 250);
        return;
      }
      const p = pageViewParams({
        origin: window.location.origin,
        pathname,
        search: search ? "?" + search : "",
        title: document.title,
        marked: document.querySelector(`[${SENSITIVE_ATTR}]`) !== null,
      });
      if (GA4_ID) window.gtag?.("event", "page_view", { send_to: GA4_ID, page_location: p.page_location, page_title: p.page_title });
      if (p.sensitive) return;
      if (ADS_ID) window.gtag?.("event", "page_view", { send_to: ADS_ID, page_location: p.page_location, page_title: p.page_title });
      // Meta reads the real URL itself, so it skips searches too.
      if (!search.includes("q=")) window.fbq?.("track", "PageView");
    };
    // Let the new page's markup land before checking it for the sensitive marker.
    timer = setTimeout(send, 0);
    return () => clearTimeout(timer);
  }, [pathname, search]);

  return null;
}
