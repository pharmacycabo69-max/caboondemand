"use client";

import { useCart } from "./CartProvider";
import { store } from "@/config/store";
import { formatUSD } from "@/lib/money";

/** Progress toward the order minimum, then toward free delivery. */
export function DeliveryProgress({ className = "" }: { className?: string }) {
  const { subtotal } = useCart();
  const min = store.minimumOrderCents;
  const free = store.deliveryFeeCents > 0 ? store.freeDeliveryFromCents : 0;

  let message: React.ReactNode;
  let goal: number;
  let tone: string;
  if (subtotal < min) {
    goal = min;
    tone = "bg-coral";
    message = <>Add <b>{formatUSD(min - subtotal)}</b> to reach the {formatUSD(min)} order minimum.</>;
  } else if (free > 0 && subtotal < free) {
    goal = free;
    tone = "bg-amber-400";
    message = <>Add <b>{formatUSD(free - subtotal)}</b> more for <b>free delivery</b>.</>;
  } else {
    goal = Math.max(1, subtotal);
    tone = "bg-brand-green";
    message = free > 0 ? <>🎉 You’ve unlocked <b>free delivery</b>.</> : <>You’ve reached the order minimum.</>;
  }
  const progress = Math.min(100, Math.round((subtotal / goal) * 100));

  return (
    <div className={className}>
      <div className="h-2 overflow-hidden rounded-full bg-white" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
        <div className={`h-full rounded-full transition-all ${tone}`} style={{ width: `${progress}%` }} />
      </div>
      <p className="mt-2 text-xs text-slate-600">{message}</p>
      <p className="mt-1 text-[11px] text-slate-500">
        {formatUSD(min)} minimum{free > 0 ? ` · Free delivery from ${formatUSD(free)}` : ""}
      </p>
    </div>
  );
}
