// OrderSource backed by Stripe Checkout Sessions: read-only (GET requests only), with the
// STRIPE_SECRET_KEY the checkout already uses. The mapper is pure so tests can load it.
import { TENANT, type Order, type OrderSource } from "./ports.ts";

export type StripeSessionLike = {
  id: string;
  created: number;
  livemode: boolean;
  status?: string | null;
  payment_status?: string | null;
  amount_total?: number | null;
  currency?: string | null;
  payment_intent?: string | { id: string } | null;
  customer_details?: { email?: string | null; phone?: string | null; name?: string | null } | null;
  metadata?: Record<string, string> | null;
  line_items?: { data?: { description?: string | null; quantity?: number | null; amount_total?: number | null }[] } | null;
};

export function orderFromStripeSession(s: StripeSessionLike): Order {
  const m = s.metadata ?? {};
  const pi = typeof s.payment_intent === "string" ? s.payment_intent : s.payment_intent?.id;
  const status = s.payment_status === "paid" || s.payment_status === "no_payment_required" ? s.payment_status : "unpaid";
  return {
    tenant: TENANT,
    id: s.id,
    createdAt: new Date(s.created * 1000).toISOString(),
    live: s.livemode,
    paymentStatus: status,
    totalCents: s.amount_total ?? 0,
    currency: (s.currency ?? "usd").toLowerCase(),
    customer: {
      name: m.customer_name || s.customer_details?.name || "",
      phone: m.customer_phone || s.customer_details?.phone || "",
      email: s.customer_details?.email || "",
    },
    delivery: {
      address: m.delivery_address ?? "",
      when: m.delivery_time ?? "",
      fee: m.delivery_fee ?? "",
      notes: m.notes ?? "",
    },
    ageConfirmed: m.age_confirmed === "yes" || m.age_confirmed === "true",
    items: (s.line_items?.data ?? []).map((l) => ({
      description: l.description ?? "",
      quantity: l.quantity ?? 0,
      amountCents: l.amount_total ?? 0,
    })),
    paymentUrl: pi ? `https://dashboard.stripe.com/${s.livemode ? "" : "test/"}payments/${pi}` : "",
  };
}

export function stripeOrderSource(secretKey: string, fetchImpl: typeof fetch = fetch): OrderSource {
  return {
    name: "Stripe",
    async listOrders({ limit, after }) {
      const qs = new URLSearchParams({ limit: String(Math.min(Math.max(limit, 1), 100)), status: "complete" });
      qs.append("expand[]", "data.line_items");
      if (after) qs.set("starting_after", after);
      const res = await fetchImpl(`https://api.stripe.com/v1/checkout/sessions?${qs}`, {
        headers: { authorization: `Bearer ${secretKey}` },
        cache: "no-store",
      });
      const data = (await res.json()) as { data?: StripeSessionLike[]; has_more?: boolean; error?: { message?: string } };
      if (!res.ok) throw new Error(`Stripe: ${data?.error?.message ?? res.status}`);
      const sessions = data.data ?? [];
      return {
        orders: sessions.map(orderFromStripeSession),
        nextCursor: data.has_more && sessions.length ? sessions[sessions.length - 1].id : null,
      };
    },
  };
}
