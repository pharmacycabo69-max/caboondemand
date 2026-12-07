"use client";

import Script from "next/script";
import { useEffect, useState } from "react";
import { captureAttribution } from "@/lib/contact";
import { CONSENT_CHANGED_EVENT, CONSENT_KEY, readConsent, type Consent } from "@/lib/consent";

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
      {/* Meta has no consent mode equivalent here: the pixel only loads after the visitor accepts. */}
      {META_ID && consent === "granted" && (
        <Script id="meta-pixel" strategy="lazyOnload">{`
          !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
          fbq('init','${META_ID}');fbq('track','PageView');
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
            ${GA4_ID ? `gtag('config','${GA4_ID}');` : ""}
            ${ADS_ID ? `gtag('config','${ADS_ID}');` : ""}
          `}</Script>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${TAG_ID}`} strategy="afterInteractive" />
        </>
      )}
    </>
  );
}
