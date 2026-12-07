"use client";

import { openConsentSettings, trackingConfigured } from "@/lib/consent";

/** Footer link that reopens the cookie choice. Hidden when no tracking tag is configured. */
export function CookieSettingsButton({ className }: { className?: string }) {
  if (!trackingConfigured) return null;
  return (
    <button type="button" onClick={openConsentSettings} className={className}>
      Cookie settings
    </button>
  );
}
