import "server-only";
import { getProductById } from "@/lib/catalog";
import type { AnalyticsItem } from "@/lib/analytics";

type StripeLine = {
  quantity: number;
  amount_total: number;
  description: string;
  price?: { unit_amount?: number; product?: { name?: string; metadata?: Record<string, string> } | string };
};

export type VerifiedPurchase = { transactionId: string; totalCents: number; shippingCents: number; items: AnalyticsItem[] };

/**
 * Reads the Stripe Checkout session on the server and returns the purchase only if it is
 * paid. The browser never supplies amounts, so the GA4/Ads purchase can't be faked from the URL.
 */
export async function verifiedPurchase(sessionId: string | undefined): Promise<VerifiedPurchase | null> {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key || !sessionId || !/^cs_(test|live)_[A-Za-z0-9]+$/.test(sessionId)) return null;
  try {
    const res = await fetch(
      `https://api.stripe.com/v1/checkout/sessions/${sessionId}?expand[]=line_items.data.price.product`,
      { headers: { authorization: `Bearer ${key}` }, cache: "no-store" },
    );
    if (!res.ok) return null;
    const s = (await res.json()) as { id: string; payment_status?: string; amount_total?: number; line_items?: { data: StripeLine[] } };
    if (s.payment_status !== "paid") return null;
    const items: AnalyticsItem[] = [];
    let shippingCents = 0;
    for (const l of s.line_items?.data ?? []) {
      const product = typeof l.price?.product === "object" ? l.price.product : undefined;
      const id = Number(product?.metadata?.catalog_id);
      const known = id ? getProductById(id) : undefined;
      if (known) {
        items.push({ id, name: known.name, price: l.price?.unit_amount ?? known.price, qty: l.quantity, department: known.department });
      } else if (/^Delivery/.test(l.description)) {
        shippingCents += l.amount_total;
      }
    }
    return { transactionId: s.id, totalCents: s.amount_total ?? 0, shippingCents, items };
  } catch {
    return null;
  }
}
