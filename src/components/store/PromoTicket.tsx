import Link from "next/link";
import { store } from "@/config/store";
import { formatPrice } from "@/lib/money";

// Two half-masks, each punching one round notch where the perforation meets the edge.
// The notches are real holes, so the hero photo shows through them.
const notchMask =
  "radial-gradient(circle 11px at var(--cut) 0, #0000 97%, #000) top / 100% 51% no-repeat, " +
  "radial-gradient(circle 11px at var(--cut) 100%, #0000 97%, #000) bottom / 100% 51% no-repeat";

/**
 * Branded ticket/coupon for the hero. It advertises the real free-delivery threshold, which
 * the cart and checkout already apply automatically, so there is no code to type.
 * Animations (drop-in, float, shine, stamp) live in globals.css and respect reduced motion.
 */
export function PromoTicket() {
  return (
    <div className="ticket-anim relative drop-shadow-[0_18px_30px_rgba(0,0,0,0.45)]">
      <Link
        href="/shop"
        aria-label={`Free delivery on orders over ${formatPrice(store.freeDeliveryFromCents)}. Start shopping`}
        style={{ WebkitMask: notchMask, mask: notchMask }}
        className="ticket-shine group relative flex overflow-hidden rounded-2xl bg-gradient-to-br from-[#f6ebd0] via-gold-light to-[#c9a96e] text-brand-navy [--cut:112px] sm:[--cut:136px]"
      >
        {/* Stub: logo + brand */}
        <div className="flex w-[112px] shrink-0 flex-col items-center justify-center gap-2 px-3 py-5 text-center sm:w-[136px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-512.png" alt="" width={44} height={44} className="h-11 w-11 rounded-xl shadow-md" />
          <p className="font-display text-[15px] font-medium leading-tight">
            Cabo <span className="italic text-gold-dark">On Demand</span>
          </p>
        </div>

        {/* Perforation */}
        <div className="my-3 w-0 border-l-2 border-dashed border-brand-navy/25" aria-hidden />

        {/* Offer */}
        <div className="relative flex flex-1 flex-col justify-center px-4 py-5 sm:px-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-dark">Villa delivery pass</p>
          <p className="mt-1 whitespace-nowrap font-display text-[22px] font-semibold leading-none min-[400px]:text-[26px] sm:text-[32px]">FREE DELIVERY</p>
          <p className="mt-1.5 text-xs font-medium sm:text-sm">
            On orders over {formatPrice(store.freeDeliveryFromCents)} · {store.deliveryTime}
          </p>
          <p className="mt-2 text-[10px] uppercase tracking-[0.16em] text-brand-navy/60">
            Applied automatically <span className="ml-1 inline-block transition-transform group-hover:translate-x-1">→</span>
          </p>
        </div>
      </Link>
      {/* Stamp sticker, outside the mask so it can hang over the edge */}
      <span
        aria-hidden
        className="ticket-stamp absolute -right-3 -top-4 flex h-14 w-14 flex-col items-center justify-center rounded-full bg-brand-navy text-center text-[9px] font-bold uppercase leading-[1.15] tracking-[0.14em] text-gold-light ring-2 ring-gold-light/70 ring-offset-2 ring-offset-brand-navy"
      >
        No
        <br />
        code
      </span>
    </div>
  );
}
