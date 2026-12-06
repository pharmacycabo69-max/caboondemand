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

/** Plain-text order summary for WhatsApp. */
export function whatsappOrderMessage(lines: OrderLine[], customer: CustomerDetails, deliveryFeeCents = 0): string {
  const subtotal = subtotalOf(lines);
  const out = [
    "Hi! I'd like to place this order:",
    "",
    ...lines.map((l) => `• ${l.qty} × ${l.name} — ${usd(l.price * l.qty)}`),
    "",
    `Subtotal: ${usd(subtotal)}`,
  ];
  if (deliveryFeeCents > 0) out.push(`Delivery: ${usd(deliveryFeeCents)}`, `Total: ${usd(subtotal + deliveryFeeCents)}`);
  out.push("", `Name: ${customer.name}`, `Phone: ${customer.phone}`, `Deliver to: ${customer.address}`);
  if (customer.deliveryTime) out.push(`When: ${customer.deliveryTime}`);
  if (customer.notes) out.push(`Notes: ${customer.notes}`);
  return out.join("\n");
}
