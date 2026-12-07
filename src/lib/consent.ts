// Cookie consent for analytics and ads (Google Consent Mode v2 + Meta Pixel).
// Default: everything non-essential is denied until the visitor accepts. The choice is kept in
// localStorage and can be changed any time from "Cookie settings" in the footer.
export type Consent = "granted" | "denied";

export const CONSENT_KEY = "cod_consent";
export const OPEN_CONSENT_EVENT = "cod:open-consent";
export const CONSENT_CHANGED_EVENT = "cod:consent-changed";

/** True when any tracking tag is configured; without one there is nothing to consent to. */
export const trackingConfigured = Boolean(
  process.env.NEXT_PUBLIC_GA4_ID || process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || process.env.NEXT_PUBLIC_META_PIXEL_ID,
);

export function readConsent(): Consent | null {
  try {
    const v = localStorage.getItem(CONSENT_KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

/** Google Consent Mode v2 signals for a choice. */
export const consentSignals = (c: Consent) => ({
  ad_storage: c,
  ad_user_data: c,
  ad_personalization: c,
  analytics_storage: c,
});

export function saveConsent(c: Consent) {
  try {
    localStorage.setItem(CONSENT_KEY, c);
  } catch {}
  const w = window as unknown as { gtag?: (...a: unknown[]) => void };
  w.gtag?.("consent", "update", consentSignals(c));
  window.dispatchEvent(new CustomEvent(CONSENT_CHANGED_EVENT, { detail: c }));
}

export const openConsentSettings = () => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT));
