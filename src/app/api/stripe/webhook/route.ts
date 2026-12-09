import { NextResponse } from "next/server";
import { isOwnSession, orderEmail, verifyStripeSignature, type PaidLine, type PaidSession } from "@/lib/stripe-webhook";
import { forwardToQuickTurno, quickTurnoConfigured } from "@/lib/quickturno";

// Receives Stripe events and, for every paid card order, forwards it to QuickTurno (the central
// system shared by all brands; see src/lib/quickturno.ts) and emails the shop owner.
// Uses the Stripe and Resend REST APIs directly (no SDKs).
//
// Env:
//   STRIPE_WEBHOOK_SECRET  whsec_... from the webhook endpoint in the Stripe dashboard
//   STRIPE_SECRET_KEY      same key the checkout uses (to read the order's line items)
//   RESEND_API_KEY         re_... from resend.com
//   ORDER_EMAIL_TO         where order emails go (comma-separated for several)
//   ORDER_EMAIL_FROM       optional sender, e.g. "Cabo On Demand <orders@caboondemand.com>"
//                          (the domain must be verified in Resend; defaults to Resend's test sender)
//   TURNO_WEBHOOK_URL / WEB_PAYMENT_SECRET / TURNO_ORG_SLUG  optional, QuickTurno (same as the clinic)

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function fetchLines(sessionId: string, key: string): Promise<PaidLine[]> {
  const res = await fetch(`https://api.stripe.com/v1/checkout/sessions/${sessionId}/line_items?limit=100`, {
    headers: { authorization: `Bearer ${key}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`stripe line_items: ${data?.error?.message ?? res.status}`);
  return (data.data ?? []).map((l: PaidLine) => ({
    description: l.description,
    quantity: l.quantity,
    amount_total: l.amount_total,
  }));
}

async function sendEmail(session: PaidSession, lines: PaidLine[]) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = (process.env.ORDER_EMAIL_TO ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  if (!apiKey || !to.length) throw new Error("RESEND_API_KEY or ORDER_EMAIL_TO is not set");

  const { subject, text, html } = orderEmail(session, lines);
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      authorization: `Bearer ${apiKey}`,
      "content-type": "application/json",
      // Stripe may deliver the same event more than once; this keeps it to one email.
      "idempotency-key": `order-${session.id}`,
    },
    body: JSON.stringify({
      from: process.env.ORDER_EMAIL_FROM || "Cabo On Demand <onboarding@resend.dev>",
      to,
      reply_to: session.customer_details?.email || undefined,
      subject,
      text,
      html,
    }),
  });
  if (!res.ok) throw new Error(`resend: ${res.status} ${await res.text()}`);
}

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const key = process.env.STRIPE_SECRET_KEY;
  if (!secret || !key) {
    console.error("stripe webhook: STRIPE_WEBHOOK_SECRET or STRIPE_SECRET_KEY is not set");
    return NextResponse.json({ error: "not configured" }, { status: 500 });
  }

  const payload = await req.text();
  if (!verifyStripeSignature(payload, req.headers.get("stripe-signature"), secret)) {
    return NextResponse.json({ error: "invalid signature" }, { status: 400 });
  }

  const event = JSON.parse(payload) as { type: string; data: { object: PaidSession & { payment_status?: string } } };
  const paidNow =
    (event.type === "checkout.session.completed" && event.data.object.payment_status === "paid") ||
    event.type === "checkout.session.async_payment_succeeded";
  if (!paidNow) return NextResponse.json({ received: true, ignored: event.type });

  const session = event.data.object;
  // Another brand's payment on the shared Stripe account: not ours to forward or email.
  if (!isOwnSession(session)) return NextResponse.json({ received: true, ignored: "other site" });
  let lines: PaidLine[];
  try {
    lines = await fetchLines(session.id, key);
  } catch (err) {
    // A non-2xx makes Stripe retry the event for up to 3 days.
    console.error("stripe webhook: line items failed", session.id, (err as Error).message);
    return NextResponse.json({ error: "line items failed" }, { status: 500 });
  }

  const inQuickTurno = await forwardToQuickTurno(session, lines, process.env);
  let emailed = false;
  try {
    await sendEmail(session, lines);
    emailed = true;
  } catch (err) {
    console.error("stripe webhook: order email failed", session.id, (err as Error).message);
  }
  if (quickTurnoConfigured(process.env) && !inQuickTurno) console.error("stripe webhook: QuickTurno did not take", session.id);

  // Ask Stripe to retry only when no channel got the order: a retry after QuickTurno accepted it
  // could create a second entry there (the email is deduplicated by its idempotency key).
  if (!inQuickTurno && !emailed) return NextResponse.json({ error: "notification failed" }, { status: 500 });
  return NextResponse.json({ received: true, quickturno: inQuickTurno, email: emailed });
}
