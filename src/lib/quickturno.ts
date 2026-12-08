// Forwards paid card orders to QuickTurno, the central system shared by all the brands, with
// the same signed-webhook contract CaboWalkInClinic uses (POST JSON, header x-webhook-secret).
// QuickTurno shows the order in its panel and sends the WhatsApp notices.
//
// Env (all set in Vercel; nothing is sent when the first two are missing):
//   TURNO_WEBHOOK_URL   QuickTurno's webhook URL
//   WEB_PAYMENT_SECRET  shared secret sent in x-webhook-secret
//   TURNO_ORG_SLUG      organization in QuickTurno (default "cabo-pharmacy", as the clinic)
import type { PaidLine, PaidSession } from "./stripe-webhook.ts";

export const QUICKTURNO_SOURCE = "caboondemand";

type Env = Record<string, string | undefined>;

export const quickTurnoConfigured = (env: Env) => Boolean(env.TURNO_WEBHOOK_URL && env.WEB_PAYMENT_SECRET);

const DELIVERY_LINE = /^Delivery · /;
const TIP_LINE = "Tip for the delivery team";

/** "2 × Tequila Clase Azul Plata 750 ml, 1 × Ice 5 kg" (products only), clipped. */
export function orderSummary(lines: PaidLine[], max = 480): string {
  const items = lines.filter((l) => !DELIVERY_LINE.test(l.description) && l.description !== TIP_LINE);
  const text = items.map((l) => `${l.quantity} × ${l.description}`).join(", ");
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

export function quickTurnoPayload(session: PaidSession, lines: PaidLine[], env: Env) {
  const m = session.metadata ?? {};
  const cd = session.customer_details ?? {};
  const total = (session.amount_total ?? 0) / 100;
  const tip = Number(m.tip_cents) > 0 ? Number(m.tip_cents) / 100 : 0;
  const summary = orderSummary(lines);
  const notes = [
    summary && `Order: ${summary}`,
    m.delivery_time && `Deliver: ${m.delivery_time}`,
    m.delivery_fee && `Delivery fee: ${m.delivery_fee}`,
    m.age_confirmed === "yes" && "Alcohol: 18+ confirmed, check ID at delivery",
    m.notes && `Customer notes: ${m.notes}`,
  ]
    .filter(Boolean)
    .join("\n");
  const pi = session.payment_intent ?? "";
  return {
    org_slug: env.TURNO_ORG_SLUG || "cabo-pharmacy",
    source: QUICKTURNO_SOURCE,
    payment_ref: pi || session.id,
    service_name: "Delivery order",
    customer_name: m.customer_name || cd.name || "",
    customer_phone: m.customer_phone || cd.phone || "",
    customer_email: cd.email || "",
    booking_date: m.delivery_date || "",
    booking_time: m.delivery_window || m.delivery_time || "",
    location: m.delivery_address || "",
    notes,
    currency: session.currency || "usd",
    paid_amount: Math.round((total - tip) * 100) / 100,
    tip_amount: tip,
    total_amount: total,
    stripe_url: pi ? `https://dashboard.stripe.com/${session.livemode ? "" : "test/"}payments/${pi}` : "",
    lang: "en",
  };
}

/** True when QuickTurno accepted the order; false when not configured or it failed (never throws). */
export async function forwardToQuickTurno(
  session: PaidSession,
  lines: PaidLine[],
  env: Env,
  fetchImpl: typeof fetch = fetch,
): Promise<boolean> {
  if (!quickTurnoConfigured(env)) return false;
  try {
    const res = await fetchImpl(env.TURNO_WEBHOOK_URL!, {
      method: "POST",
      headers: { "content-type": "application/json", "x-webhook-secret": env.WEB_PAYMENT_SECRET! },
      body: JSON.stringify(quickTurnoPayload(session, lines, env)),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error("quickturno forward failed:", res.status);
    return res.ok;
  } catch (err) {
    console.error("quickturno forward failed:", (err as Error).message);
    return false;
  }
}
