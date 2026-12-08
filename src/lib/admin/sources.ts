import "server-only";
// Picks the adapter behind each admin port. Today orders come from Stripe; when the central
// Supabase schema is ready, its adapter is chosen here and the pages stay the same.
import type { OrderSource } from "./ports";
import { stripeOrderSource } from "./stripe-orders";

export function getOrderSource(): OrderSource | null {
  const key = process.env.STRIPE_SECRET_KEY;
  return key ? stripeOrderSource(key) : null;
}
