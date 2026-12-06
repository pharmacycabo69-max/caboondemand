// Pure order helpers shared by the checkout page, the API route and tests.
export type OrderLine = { id: number; name: string; price: number; qty: number; department?: string };

export type CustomerDetails = {
  name: string;
  phone: string;
  email?: string;
  address: string; // villa / hotel / condo + area
  deliveryTime?: string;
  notes?: string;
  ageConfirmed?: boolean;
};

export function subtotalOf(lines: OrderLine[]) {
  return lines.reduce((n, l) => n + l.price * l.qty, 0);
}

export function hasAlcohol(lines: OrderLine[]) {
  return lines.some((l) => l.department === "liquor");
}

export type OrderRules = { minimumOrderCents: number; alcoholMinAge: number };

/** Returns a list of human-readable problems; empty when the order can be placed. */
export function validateOrder(lines: OrderLine[], customer: CustomerDetails, rules: OrderRules): string[] {
  const errors: string[] = [];
  if (!lines.length) errors.push("Your cart is empty.");
  if (lines.some((l) => !Number.isInteger(l.qty) || l.qty < 1 || l.qty > 99)) errors.push("Invalid quantity.");
  const subtotal = subtotalOf(lines);
  if (lines.length && subtotal < rules.minimumOrderCents) {
    errors.push(`Minimum order is $${(rules.minimumOrderCents / 100).toFixed(2)}.`);
  }
  if (!customer.name?.trim()) errors.push("Name is required.");
  if (!customer.phone || customer.phone.replace(/\D/g, "").length < 8) errors.push("A valid phone / WhatsApp number is required.");
  if (!customer.address?.trim()) errors.push("Delivery address is required.");
  if (customer.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) errors.push("Email looks invalid.");
  if (hasAlcohol(lines) && !customer.ageConfirmed) {
    errors.push(`Please confirm you are ${rules.alcoholMinAge}+ and will show ID for alcohol.`);
  }
  return errors;
}

const usd = (cents: number) => `$${(cents / 100).toFixed(2)}`;

// ---- Tips ------------------------------------------------------------------
export const TIP_PERCENTS = [10, 15, 20] as const;

export type TipChoice = { kind: "none" } | { kind: "percent"; percent: number } | { kind: "custom"; cents: number };

/** Tip amount in cents for a choice, computed on the product subtotal. */
export function tipCents(choice: TipChoice | undefined, subtotal: number): number {
  if (!choice) return 0;
  if (choice.kind === "percent") return Math.round((subtotal * choice.percent) / 100);
  if (choice.kind === "custom") return Number.isFinite(choice.cents) ? Math.max(0, Math.round(choice.cents)) : 0;
  return 0;
}

/** Returns an error message, or null when the tip is acceptable. Custom tips are capped at the subtotal. */
export function validateTip(choice: TipChoice | undefined, subtotal: number): string | null {
  if (!choice || choice.kind === "none") return null;
  if (choice.kind === "percent") {
    return (TIP_PERCENTS as readonly number[]).includes(choice.percent) ? null : "Invalid tip option.";
  }
  if (choice.kind === "custom") {
    if (!Number.isInteger(choice.cents) || choice.cents < 0) return "Invalid tip amount.";
    if (choice.cents > subtotal) return "Tip can't be more than the order subtotal.";
    return null;
  }
  return "Invalid tip option.";
}

export function tipLabel(choice: TipChoice | undefined): string {
  if (!choice || choice.kind === "none") return "No tip";
  return choice.kind === "percent" ? `Tip (${choice.percent}%)` : "Tip";
}

/** Plain-text order summary for WhatsApp. */
export function whatsappOrderMessage(
  lines: OrderLine[],
  customer: CustomerDetails,
  deliveryFeeCents = 0,
  tip: TipChoice = { kind: "none" },
): string {
  const subtotal = subtotalOf(lines);
  const tipAmount = tipCents(tip, subtotal);
  const out = [
    "Hi! I'd like to place this order:",
    "",
    ...lines.map((l) => `• ${l.qty} × ${l.name} — ${usd(l.price * l.qty)}`),
    "",
    `Subtotal: ${usd(subtotal)}`,
  ];
  if (deliveryFeeCents > 0) out.push(`Delivery: ${usd(deliveryFeeCents)}`);
  if (tipAmount > 0) out.push(`${tipLabel(tip)}: ${usd(tipAmount)}`);
  if (deliveryFeeCents > 0 || tipAmount > 0) out.push(`Total: ${usd(subtotal + deliveryFeeCents + tipAmount)}`);
  out.push("", `Name: ${customer.name}`, `Phone: ${customer.phone}`, `Deliver to: ${customer.address}`);
  if (customer.deliveryTime) out.push(`When: ${customer.deliveryTime}`);
  if (customer.notes) out.push(`Notes: ${customer.notes}`);
  return out.join("\n");
}
