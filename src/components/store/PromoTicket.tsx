import Link from "next/link";
import { store } from "@/config/store";
import { formatPrice } from "@/lib/money";

/**
 * Branded ticket/coupon for the hero. It advertises the real free-delivery threshold, which
 * the cart and checkout already apply automatically, so there is no code to type.
 */
export function PromoTicket() {
  return (
    <Link
      href="/shop"
      aria-label={`Free delivery on orders over ${formatPrice(store.freeDeliveryFromCents)}. Start shopping`}
      className="group relative flex overflow-hidden rounded-2xl bg-gradient-to-br from-[#f3e6c8] via-gold-light to-[#c9a96e] text-brand-navy shadow-xl shadow-black/30 transition-transform hover:-translate-y-0.5"
    >
      {/* Stub: logo + brand */}
      <div className="flex w-[34%] shrink-0 flex-col items-center justify-center gap-2 px-3 py-4 text-center sm:w-[30%]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo-512.png" alt="" width={44} height={44} className="h-11 w-11 rounded-xl shadow-md" />
        <p className="font-display text-[15px] font-medium leading-tight">
          Cabo <span className="italic text-gold-dark">On Demand</span>
        </p>
      </div>

      {/* Perforation with the two punched notches */}
      <div className="relative w-0 border-l-2 border-dashed border-brand-navy/25" aria-hidden>
        <span className="absolute -left-[11px] -top-[11px] h-5 w-5 rounded-full bg-brand-navy" />
        <span className="absolute -bottom-[11px] -left-[11px] h-5 w-5 rounded-full bg-brand-navy" />
      </div>

      {/* Offer */}
      <div className="flex flex-1 flex-col justify-center px-4 py-4 sm:px-6">
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-dark">Villa delivery pass</p>
        <p className="mt-1 font-display text-[26px] font-semibold leading-none sm:text-[32px]">FREE DELIVERY</p>
        <p className="mt-1.5 text-xs font-medium sm:text-sm">
          On orders over {formatPrice(store.freeDeliveryFromCents)} · {store.deliveryTime}
        </p>
        <p className="mt-2 text-[10px] uppercase tracking-[0.16em] text-brand-navy/60">
          Applied automatically · No code needed <span className="ml-1 inline-block transition-transform group-hover:translate-x-0.5">→</span>
        </p>
      </div>
    </Link>
  );
}
