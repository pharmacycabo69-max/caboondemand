"use client";

import { usePathname } from "next/navigation";
import { trackContact, whatsappHref } from "@/lib/contact";

const MESSAGE = "Hi, I'd like some help with an order";

/** Floating WhatsApp button (tablet and desktop). Hidden on checkout to keep it focused. */
export function WhatsAppFloat() {
  const pathname = usePathname();
  if (pathname?.startsWith("/checkout")) return null;

  return (
    <a
      href={whatsappHref(MESSAGE)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      onClick={(e) => {
        // Add the ad attribution at click time (it lives in localStorage).
        e.currentTarget.href = whatsappHref(MESSAGE, true);
        trackContact("whatsapp", "floating button");
      }}
      // Phones already have WhatsApp in the bottom nav; a second button there only covers content.
      className="group fixed bottom-6 right-6 z-40 hidden items-center gap-2 md:flex"
    >
      <span className="pointer-events-none hidden translate-x-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-brand-navy opacity-0 shadow-lg ring-1 ring-slate-200 transition duration-300 group-hover:translate-x-0 group-hover:opacity-100 md:block">
        Chat with us
      </span>
      <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl shadow-black/25 transition-transform duration-300 group-hover:scale-105 group-active:scale-95">
        <span className="absolute inset-0 rounded-full bg-[#25D366] opacity-60 motion-safe:animate-ping [animation-duration:2.4s]" aria-hidden />
        <svg viewBox="0 0 32 32" aria-hidden className="relative h-7 w-7 fill-current">
          <path d="M16.04 3C9.4 3 4 8.36 4 14.97c0 2.11.56 4.17 1.62 5.99L4 29l8.27-2.15a12.1 12.1 0 0 0 3.77.6h.01C22.68 27.45 28 22.09 28 15.48 28 8.87 22.68 3 16.04 3Zm0 22.4h-.01a10.06 10.06 0 0 1-5.12-1.4l-.37-.22-4.91 1.28 1.31-4.77-.24-.39a9.86 9.86 0 0 1-1.53-5.3c0-5.5 4.5-9.97 10.04-9.97 2.68 0 5.2 1.04 7.1 2.93a9.86 9.86 0 0 1 2.93 7.05c0 5.5-4.5 10.8-9.2 10.8Zm5.51-7.46c-.3-.15-1.78-.87-2.05-.97-.28-.1-.48-.15-.68.15-.2.3-.78.97-.96 1.17-.18.2-.35.22-.65.07-.3-.15-1.27-.46-2.42-1.48-.9-.8-1.5-1.78-1.67-2.08-.18-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.68-1.63-.93-2.23-.24-.58-.49-.5-.68-.51h-.58c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.48.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.08 1.78-.72 2.03-1.42.25-.7.25-1.3.18-1.42-.08-.13-.28-.2-.58-.35Z" />
        </svg>
      </span>
    </a>
  );
}
