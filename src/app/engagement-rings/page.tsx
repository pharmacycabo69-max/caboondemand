import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getProductById } from "@/lib/catalog";
import { formatPrice } from "@/lib/money";
import { whatsappHref } from "@/lib/contact";
import { ArrowRightIcon } from "@/components/store/Icons";

export const metadata: Metadata = {
  title: { absolute: "Custom Engagement Rings in Cabo | Designed for Your Proposal" },
  description:
    "Custom-made engagement rings for your Los Cabos proposal: design it with us on WhatsApp, approve a 3D render, and have the ring delivered to your villa, ready for the big moment.",
  alternates: { canonical: "/engagement-rings" },
};

const HERO = "/photos/hero-ring.webp"; // Unsplash License, photo-1605100804763 (mirrored)
const consult = whatsappHref("Hi, I'd like to design a custom engagement ring");

const steps = [
  { t: "Tell us about her", d: "Share your budget, style, ring size and inspiration photos on WhatsApp. No commitment." },
  { t: "Approve your design", d: "We send you sketches and a 3D render with the stone options, so you see the ring before it's made." },
  { t: "Handcrafted for you", d: "Your ring is made to order. Plan ahead: we'll confirm the timeline with your design." },
  { t: "Delivered in Cabo", d: "We deliver to your villa or hand it to you at your proposal set-up, discreetly." },
];

const choices = [
  { t: "Metal", d: "Yellow, white or rose gold, or platinum." },
  { t: "Center stone", d: "Natural or lab-grown diamond, sapphire, or a stone that means something to you." },
  { t: "Setting", d: "Solitaire, halo, three-stone, pavé band, vintage or minimal." },
  { t: "The details", d: "Engraving, hidden halo, a matching wedding band." },
];

const faqs = [
  {
    q: "How much does a custom engagement ring cost?",
    a: "It depends on the metal and the stone you choose. Tell us your budget on WhatsApp and we'll design around it, with a clear quote before anything is made.",
  },
  {
    q: "How far ahead should I order?",
    a: "Custom rings are made to order, so reach out as early as you can before your trip. We confirm the delivery date together with your design.",
  },
  {
    q: "What if I don't know her ring size?",
    a: "Ask us for discreet ways to find it. We'll also tell you about resizing after the proposal.",
  },
  {
    q: "Can you also plan the proposal?",
    a: "Yes. Pair your ring with a villa, beach or ranch proposal, with flowers, a photographer and live music.",
  },
];

// Proposal packages to pair with the ring (own products in src/config/own-products.ts).
const PROPOSALS = [900111, 900112, 900113];

export default function EngagementRingsPage() {
  const proposals = PROPOSALS.map(getProductById).filter((p) => p !== undefined);
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-brand-navy text-white">
        <Image src={HERO} alt="Diamond halo engagement ring on a black ring box" fill priority sizes="100vw" quality={80} className="-z-10 object-cover object-[75%_center]" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-brand-navy via-brand-navy/60 to-brand-navy/10 md:bg-gradient-to-r md:from-brand-navy md:via-brand-navy/80 md:to-brand-navy/10" />
        <div className="mx-auto flex min-h-[560px] max-w-6xl flex-col justify-end px-4 pb-12 pt-40 md:min-h-[620px] md:justify-center md:py-24">
          <div className="max-w-xl">
            <p className="eyebrow !text-gold-light">Custom engagement rings · Los Cabos</p>
            <h1 className="mt-5 font-display text-[42px] font-medium leading-[1.04] tracking-tight md:text-6xl">
              One ring, <span className="italic text-gold-light">made only for her.</span>
            </h1>
            <p className="mt-5 max-w-md text-base leading-relaxed text-white/80 md:text-lg">
              Design a one-of-a-kind engagement ring with us, approve it in 3D, and we&apos;ll have it waiting in Cabo for your proposal.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href={consult} target="_blank" rel="noopener noreferrer" className="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-gold-dark px-8 text-base font-semibold text-white shadow-lg shadow-black/20 transition hover:bg-[#7a5d33]">
                Start my design on WhatsApp <ArrowRightIcon className="h-4 w-4" />
              </a>
              <a href="#how" className="inline-flex h-14 items-center justify-center rounded-full border border-white/40 px-8 text-base font-semibold text-white backdrop-blur-sm transition hover:bg-white/10">
                How it works
              </a>
            </div>
            <p className="mt-5 text-xs tracking-wide text-white/60">Free design consultation · Quote before anything is made · Discreet delivery</p>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="scroll-mt-28 bg-ivory">
        <div className="mx-auto max-w-6xl px-4 py-14 md:py-20">
          <div className="text-center">
            <p className="eyebrow">From idea to &ldquo;yes&rdquo;</p>
            <h2 className="mt-2 font-display text-3xl font-medium text-brand-navy md:text-[40px]">How it works</h2>
          </div>
          <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s.t} className="text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-gold/40 font-display text-xl text-gold">{i + 1}</span>
                <p className="mt-4 font-display text-xl text-brand-navy">{s.t}</p>
                <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-slate-600">{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Design choices */}
      <section className="mx-auto max-w-6xl px-4 py-14 md:py-20">
        <div className="grid gap-10 md:grid-cols-[1fr_1.2fr] md:items-center">
          <div>
            <p className="eyebrow">Your design, your way</p>
            <h2 className="mt-2 font-display text-3xl font-medium text-brand-navy md:text-[40px]">Every detail is your choice.</h2>
            <p className="mt-4 text-slate-600">Bring a photo of a ring she loves, or start from scratch. We guide you through each choice and design around your budget.</p>
            <a href={consult} target="_blank" rel="noopener noreferrer" className="mt-7 inline-flex h-12 items-center gap-2 rounded-full bg-brand-navy px-7 font-semibold text-white transition hover:bg-brand-navy/90">
              Talk to a designer <ArrowRightIcon className="h-4 w-4" />
            </a>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {choices.map((c) => (
              <li key={c.t} className="rounded-3xl border border-sand-dark bg-white p-6">
                <p className="font-display text-xl text-brand-navy">{c.t}</p>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{c.d}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Pair with a proposal */}
      {proposals.length > 0 && (
        <section className="bg-sand">
          <div className="mx-auto max-w-6xl px-4 py-14 md:py-20">
            <div className="text-center">
              <p className="eyebrow">Complete the moment</p>
              <h2 className="mt-2 font-display text-3xl font-medium text-brand-navy md:text-[40px]">Pair it with a proposal</h2>
            </div>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {proposals.map((p) => (
                <Link key={p.id} href={`/product/${p.slug}`} className="group overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-sand-dark/70">
                  <div className="relative aspect-[4/3] overflow-hidden">
                    {p.image && <Image src={p.image} alt="" fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />}
                  </div>
                  <div className="p-5">
                    <p className="font-display text-xl text-brand-navy">{p.name}</p>
                    <p className="mt-1 text-sm font-semibold text-gold-dark">{p.price > 0 ? `From ${formatPrice(p.price)}` : "Price on request"}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-4 py-14 md:py-20">
        <h2 className="text-center font-display text-3xl font-medium text-brand-navy md:text-[40px]">Questions</h2>
        <div className="mt-8 divide-y divide-sand-dark border-y border-sand-dark">
          {faqs.map((f) => (
            <details key={f.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-brand-navy">
                {f.q}
                <span className="text-gold transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{f.a}</p>
            </details>
          ))}
        </div>
        <div className="mt-10 text-center">
          <a href={consult} target="_blank" rel="noopener noreferrer" className="inline-flex h-14 items-center gap-2 rounded-full bg-gold-dark px-8 font-semibold text-white transition hover:bg-[#7a5d33]">
            Start my design on WhatsApp <ArrowRightIcon className="h-4 w-4" />
          </a>
        </div>
      </section>
    </main>
  );
}
