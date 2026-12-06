"use client";

import { useState } from "react";
import { useCart } from "./CartProvider";
import { TIP_PERCENTS } from "@/lib/order";
import { formatUSD } from "@/lib/money";

/** Tip step shown before checkout: no tip, 10/15/20 % or a custom amount. */
export function TipSelector() {
  const { tip, setTip, subtotal, tipAmount } = useCart();
  const [custom, setCustom] = useState(tip.kind === "custom" ? (tip.cents / 100).toFixed(2) : "");

  const pill = (on: boolean) =>
    `flex h-14 flex-col items-center justify-center rounded-2xl border text-sm font-semibold transition ${
      on ? "border-brand-green bg-brand-green text-white" : "border-slate-200 bg-white text-brand-navy hover:border-brand-green/50"
    }`;

  return (
    <section aria-labelledby="tip-title" className="rounded-2xl bg-white p-4 ring-1 ring-black/5">
      <div className="flex items-baseline justify-between">
        <h2 id="tip-title" className="font-semibold text-brand-navy">Add a tip for your delivery team</h2>
        {tipAmount > 0 && <span className="text-sm font-semibold text-brand-green">{formatUSD(tipAmount)}</span>}
      </div>
      <p className="mt-0.5 text-xs text-slate-500">Optional. Thank you for supporting our local team.</p>
      <div className="mt-3 grid grid-cols-5 gap-2" role="radiogroup" aria-label="Tip">
        <button type="button" role="radio" aria-checked={tip.kind === "none"} onClick={() => setTip({ kind: "none" })} className={pill(tip.kind === "none")}>
          No tip
        </button>
        {TIP_PERCENTS.map((p) => {
          const on = tip.kind === "percent" && tip.percent === p;
          return (
            <button key={p} type="button" role="radio" aria-checked={on} onClick={() => setTip({ kind: "percent", percent: p })} className={pill(on)}>
              {p}%
              <span className={`text-[11px] font-normal ${on ? "text-white/80" : "text-slate-500"}`}>
                {formatUSD(Math.round((subtotal * p) / 100))}
              </span>
            </button>
          );
        })}
        <button
          type="button"
          role="radio"
          aria-checked={tip.kind === "custom"}
          onClick={() => setTip({ kind: "custom", cents: Math.round((parseFloat(custom) || 0) * 100) })}
          className={pill(tip.kind === "custom")}
        >
          Other
        </button>
      </div>
      {tip.kind === "custom" && (
        <label className="mt-3 flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 focus-within:border-brand-green">
          <span className="text-slate-500">$</span>
          <input
            type="number"
            inputMode="decimal"
            min={0}
            max={subtotal / 100}
            step="0.5"
            autoFocus
            value={custom}
            aria-label="Custom tip amount in USD"
            placeholder="0.00"
            onChange={(e) => {
              setCustom(e.target.value);
              const cents = Math.round((parseFloat(e.target.value) || 0) * 100);
              setTip({ kind: "custom", cents: Math.min(Math.max(0, cents), subtotal) });
            }}
            className="w-full bg-transparent text-base outline-none"
          />
        </label>
      )}
    </section>
  );
}
