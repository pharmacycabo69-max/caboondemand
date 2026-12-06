"use client";

import Link from "next/link";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useCart } from "./CartProvider";
import { CheckIcon } from "./Icons";

export function CartToast() {
  const { lastAdded, dismissToast, subtotal } = useCart();
  const pathname = usePathname();

  useEffect(() => {
    if (!lastAdded) return;
    const t = setTimeout(dismissToast, 3500);
    return () => clearTimeout(t);
  }, [lastAdded, dismissToast]);

  if (!lastAdded || pathname === "/cart") return null;
  const withBar = pathname.startsWith("/product/");

  return (
    <div
      key={lastAdded.at}
      role="status"
      className={`animate-toast fixed inset-x-3 z-50 mx-auto flex max-w-md items-center gap-3 rounded-2xl bg-brand-navy p-3 pl-4 text-white shadow-2xl md:bottom-6 ${
        withBar ? "bottom-24" : "bottom-[calc(4.75rem+env(safe-area-inset-bottom))]"
      }`}
    >
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-green"><CheckIcon className="h-4 w-4" /></span>
      <p className="min-w-0 flex-1 text-sm">
        <span className="block truncate font-medium">{lastAdded.name}</span>
        <span className="text-white/70">Added · Subtotal ${(subtotal / 100).toFixed(2)}</span>
      </p>
      <Link href="/cart" onClick={dismissToast} className="shrink-0 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-brand-navy">
        View cart
      </Link>
    </div>
  );
}
