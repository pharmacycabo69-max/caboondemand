// Data ports for the central admin. Pages depend on these interfaces, never on a vendor, so
// the Stripe-backed adapters used today can be swapped for the central multi-tenant Supabase
// schema without touching the pages. Every record carries its tenant.

export type TenantId = string;

/** This site inside the central platform. */
export const TENANT: TenantId = "caboondemand";

export type OrderItem = { description: string; quantity: number; amountCents: number };

export type Order = {
  tenant: TenantId;
  id: string; // provider id (Stripe Checkout Session id today)
  createdAt: string; // ISO 8601
  live: boolean; // false for test-mode orders
  paymentStatus: "paid" | "unpaid" | "no_payment_required";
  totalCents: number;
  currency: string;
  customer: { name: string; phone: string; email: string };
  delivery: { address: string; when: string; fee: string; notes: string };
  ageConfirmed: boolean;
  items: OrderItem[]; // empty when the provider did not return them
  paymentUrl: string; // where to see the payment (Stripe dashboard), or ""
};

export type OrderPage = { orders: Order[]; nextCursor: string | null };

export interface OrderSource {
  readonly name: string;
  listOrders(opts: { limit: number; after?: string }): Promise<OrderPage>;
}
