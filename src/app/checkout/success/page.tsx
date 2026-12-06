import type { Metadata } from "next";
import Link from "next/link";
import { ClearCart } from "./ClearCart";
import { ContactButton } from "@/components/ContactButton";

export const metadata: Metadata = { title: "Order received", robots: { index: false } };

export default function SuccessPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-16 text-center">
      <ClearCart />
      <h1 className="text-3xl font-bold text-brand-navy">Thank you! Your order is in.</h1>
      <p className="mt-4 text-slate-600">
        Payment received. Our team will confirm your delivery time on WhatsApp shortly.
      </p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <ContactButton kind="whatsapp" label="Message us about this order" message="Hi, I just paid for an order online" />
        <Link href="/shop" className="rounded-xl border border-slate-300 px-6 py-3.5 font-semibold text-brand-navy">Keep shopping</Link>
      </div>
    </main>
  );
}
