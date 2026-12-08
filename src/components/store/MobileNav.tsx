"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "./CartProvider";
import { BagIcon, ChatIcon, GridIcon, HomeIcon } from "./Icons";
import { whatsappHref } from "@/lib/contact";

// Bottom tab bar on phones. Hidden on pages that have their own sticky action bar.
export function MobileNav() {
  const pathname = usePathname();
  const { count, ready } = useCart();
  if (pathname.startsWith("/product/") || pathname === "/cart" || pathname === "/checkout" || pathname === "/medical") return null;

  const item = (active: boolean) =>
    `flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${active ? "text-brand-green" : "text-slate-500"}`;

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="flex">
        <Link href="/" className={item(pathname === "/")}><HomeIcon />Home</Link>
        <Link href="/shop" className={item(pathname === "/shop")}><GridIcon />Shop</Link>
        <Link href="/cart" className={`relative ${item(false)}`}>
          <BagIcon />
          Cart
          {ready && count > 0 && (
            <span className="absolute left-1/2 top-1 ml-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold-dark px-1 text-[10px] font-bold text-white">
              {count}
            </span>
          )}
        </Link>
        <a href={whatsappHref("Hi, I need help with an order")} target="_blank" rel="noopener noreferrer" className={item(false)}>
          <ChatIcon />
          WhatsApp
        </a>
      </div>
    </nav>
  );
}
