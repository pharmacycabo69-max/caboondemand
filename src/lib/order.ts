// Pure order helpers shared by the checkout page, the API route and tests.
export type OrderLine = { id: number; name: string; price: number; qty: number; department?: string };

export type CustomerDetails = {
  name: string;
  phone: string;
  email?: string;
  address: string; // villa / hotel / condo + area
  zone?: string; // one of store.zones
  deliveryDate?: string; // YYYY-MM-DD, Cabo time
  deliverySlot?: string; // "asap" or a SLOTS id
  deliveryTime?: string; // human label, derived from date + slot
  notes?: string;
  ageConfirmed?: boolean;
};

export function subtotalOf(lines: OrderLine[]) {
  return lines.reduce((n, l) => n + l.price * l.qty, 0);
}

export function hasAlcohol(lines: OrderLine[]) {
  return lines.some((l) => l.department === "liquor");
}

export type OrderRules = { minimumOrderCents: number; alcoholMinAge: number; zones?: readonly string[] };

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
  if (rules.zones && !rules.zones.includes(customer.zone ?? "")) errors.push("Please choose your delivery area.");
  if (customer.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) errors.push("Email looks invalid.");
  if (hasAlcohol(lines) && !customer.ageConfirmed) {
    errors.push(`Please confirm you are ${rules.alcoholMinAge}+ and will show ID for alcohol.`);
  }
  return errors;
}

const usd = (cents: number) => `$${(cents / 100).toFixed(2)}`;

// ---- Delivery fee ----------------------------------------------------------
export type FeeRules = { deliveryFeeCents: number; freeDeliveryFromCents: number };

/** Flat delivery fee, waived once the product subtotal reaches the free-delivery threshold. */
export function deliveryFeeFor(subtotal: number, rules: FeeRules): number {
  if (rules.deliveryFeeCents <= 0) return 0;
  if (rules.freeDeliveryFromCents > 0 && subtotal >= rules.freeDeliveryFromCents) return 0;
  return rules.deliveryFeeCents;
}

// ---- Delivery scheduling (Cabo time) ---------------------------------------
// Baja California Sur is UTC-7 all year; America/Mazatlan has the same rules.
export const CABO_TZ = "America/Mazatlan";

export type ScheduleRules = { openMinutes: number; closeMinutes: number; maxDaysAhead: number };

/** Two-hour delivery windows; ids are "HH-HH" in 24 h Cabo time. */
export function deliverySlots(rules: ScheduleRules) {
  const out: { id: string; start: number; end: number }[] = [];
  for (let s = rules.openMinutes; s + 120 <= rules.closeMinutes; s += 120) {
    const hh = (m: number) => String(Math.floor(m / 60)).padStart(2, "0");
    out.push({ id: `${hh(s)}-${hh(s + 120)}`, start: s, end: s + 120 });
  }
  return out;
}

/** Today's date (YYYY-MM-DD) and minutes since midnight in Cabo. */
export function caboNow(now = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: CABO_TZ,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(now)
      .map((p) => [p.type, p.value]),
  );
  return { date: `${parts.year}-${parts.month}-${parts.day}`, minutes: Number(parts.hour) * 60 + Number(parts.minute) };
}

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

const ASAP_LEAD = 90; // minutes: ASAP must be able to arrive before closing
const SLOT_LEAD = 120; // minutes: a window can be booked until 2 h before it ends

/** Slot ids that can still be booked for a date ("asap" only today, during opening hours). */
export function availableSlots(date: string, rules: ScheduleRules, now = new Date()): string[] {
  const today = caboNow(now);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < today.date || date > addDays(today.date, rules.maxDaysAhead)) return [];
  const slots = deliverySlots(rules);
  if (date > today.date) return slots.map((s) => s.id);
  const asap = today.minutes >= rules.openMinutes && today.minutes + ASAP_LEAD <= rules.closeMinutes ? ["asap"] : [];
  return [...asap, ...slots.filter((s) => s.end >= today.minutes + SLOT_LEAD).map((s) => s.id)];
}

export function validateSchedule(date: string | undefined, slot: string | undefined, rules: ScheduleRules, now = new Date()): string | null {
  if (!date) return "Please choose a delivery date.";
  if (!slot) return "Please choose a delivery time.";
  return availableSlots(date, rules, now).includes(slot) ? null : "That delivery time is no longer available. Please pick another.";
}

const clock = (m: number) => {
  const h = Math.floor(m / 60) % 24;
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return { h: `${h12}${m % 60 ? `:${String(m % 60).padStart(2, "0")}` : ""}`, suffix };
};

export function slotLabel(slot: string): string {
  if (slot === "asap") return "As soon as possible (60–90 min)";
  const [a, b] = slot.split("-").map((h) => Number(h) * 60);
  const s = clock(a);
  const e = clock(b);
  return s.suffix === e.suffix ? `${s.h}–${e.h} ${e.suffix}` : `${s.h} ${s.suffix}–${e.h} ${e.suffix}`;
}

export function dateLabel(date: string): string {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
}

/** e.g. "Sat, Dec 12 · 2–4 PM" or "Sun, Dec 6 · As soon as possible (60–90 min)". */
export function scheduleLabel(date: string, slot: string): string {
  return `${dateLabel(date)} · ${slotLabel(slot)}`;
}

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
  out.push(deliveryFeeCents > 0 ? `Delivery: ${usd(deliveryFeeCents)}` : "Delivery: FREE");
  if (tipAmount > 0) out.push(`${tipLabel(tip)}: ${usd(tipAmount)}`);
  if (deliveryFeeCents > 0 || tipAmount > 0) out.push(`Total: ${usd(subtotal + deliveryFeeCents + tipAmount)}`);
  out.push("", `Name: ${customer.name}`, `Phone: ${customer.phone}`, `Deliver to: ${customer.address}${customer.zone ? ` (${customer.zone})` : ""}`);
  if (customer.deliveryTime) out.push(`When: ${customer.deliveryTime}`);
  if (customer.notes) out.push(`Notes: ${customer.notes}`);
  return out.join("\n");
}
