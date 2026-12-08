// Which integrations are configured, from environment variables. Reports only "set / not set"
// and the Stripe mode from the key prefix: values are never returned.

export type ConfigCheck = { area: string; name: string; ok: boolean; detail: string };

type Env = Record<string, string | undefined>;

export function stripeMode(key: string | undefined): "live" | "test" | "missing" | "unknown" {
  if (!key) return "missing";
  if (key.startsWith("sk_live_") || key.startsWith("rk_live_")) return "live";
  if (key.startsWith("sk_test_") || key.startsWith("rk_test_")) return "test";
  return "unknown";
}

const set = (v: string | undefined) => Boolean(v && v.trim());

export function configStatus(env: Env): ConfigCheck[] {
  const mode = stripeMode(env.STRIPE_SECRET_KEY);
  const liveAllowed = env.STRIPE_ALLOW_LIVE === "true";
  const cardPayments = mode === "test" || (mode === "live" && liveAllowed);
  return [
    {
      area: "Payments",
      name: "Stripe key",
      ok: mode === "live" || mode === "test",
      detail: mode === "missing" ? "Not set: card payment is off, orders go to WhatsApp" : `Mode: ${mode}`,
    },
    {
      area: "Payments",
      name: "Card checkout",
      ok: cardPayments,
      detail: cardPayments ? (mode === "live" ? "Live charges on" : "Test mode only") : "Off",
    },
    { area: "Payments", name: "Stripe webhook secret", ok: set(env.STRIPE_WEBHOOK_SECRET), detail: "Needed for order emails" },
    {
      area: "Central (QuickTurno)",
      name: "QuickTurno webhook",
      ok: set(env.TURNO_WEBHOOK_URL) && set(env.WEB_PAYMENT_SECRET),
      detail: "TURNO_WEBHOOK_URL + WEB_PAYMENT_SECRET: paid orders go to QuickTurno",
    },
    {
      area: "Central (QuickTurno)",
      name: "Organization",
      ok: set(env.TURNO_ORG_SLUG),
      detail: set(env.TURNO_ORG_SLUG) ? "TURNO_ORG_SLUG" : "Not set: uses cabo-pharmacy, like the clinic",
    },
    { area: "Order emails", name: "Resend API key", ok: set(env.RESEND_API_KEY), detail: "Sends the paid-order email" },
    { area: "Order emails", name: "Order email recipients", ok: set(env.ORDER_EMAIL_TO), detail: "ORDER_EMAIL_TO" },
    { area: "Order emails", name: "Sender address", ok: set(env.ORDER_EMAIL_FROM), detail: "Optional; Resend test sender otherwise" },
    { area: "Measurement", name: "GA4", ok: set(env.NEXT_PUBLIC_GA4_ID), detail: "NEXT_PUBLIC_GA4_ID" },
    { area: "Measurement", name: "Google Ads", ok: set(env.NEXT_PUBLIC_GOOGLE_ADS_ID), detail: "NEXT_PUBLIC_GOOGLE_ADS_ID" },
    {
      area: "Measurement",
      name: "Ads purchase conversion",
      ok: set(env.NEXT_PUBLIC_GOOGLE_ADS_PURCHASE_LABEL),
      detail: "NEXT_PUBLIC_GOOGLE_ADS_PURCHASE_LABEL",
    },
    {
      area: "Measurement",
      name: "Ads lead conversion",
      ok: set(env.NEXT_PUBLIC_GOOGLE_ADS_CONVERSION_LABEL),
      detail: "NEXT_PUBLIC_GOOGLE_ADS_CONVERSION_LABEL",
    },
    { area: "Measurement", name: "Meta Pixel", ok: set(env.NEXT_PUBLIC_META_PIXEL_ID), detail: "NEXT_PUBLIC_META_PIXEL_ID" },
  ];
}
