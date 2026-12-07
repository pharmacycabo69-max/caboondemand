// Product pages from the retired source-store catalog answer 410 Gone (with noindex), so
// search engines drop them instead of treating them as soft 404s or redirecting them all to
// the home page. Only our own products (own-products.ts, approved own-catalog.json) are served.
import { NextResponse, type NextRequest } from "next/server";
import { ownProducts } from "@/config/own-products";
import { site } from "@/config/site";
import ownCatalog from "@/data/own-catalog.json";

const VISIBLE = new Set(["published", "out_of_stock", "on_request"]);
const liveSlugs = new Set<string>([
  ...ownProducts.map((p) => p.slug),
  ...(ownCatalog as { slug: string; status: string }[]).filter((p) => VISIBLE.has(p.status)).map((p) => p.slug),
]);

const GONE_HTML = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Product no longer available | Cabo On Demand</title><style>body{font-family:system-ui,sans-serif;background:#f7f3ea;color:#0b1b33;display:grid;place-items:center;min-height:100vh;margin:0;padding:24px;text-align:center}a{display:inline-block;margin:8px;padding:12px 22px;border-radius:999px;background:#0b1b33;color:#fff;text-decoration:none;font-weight:600}a.alt{background:#b08d57}</style></head><body><main><h1>This product is no longer available</h1><p>We can still get it for you: send us your list and we'll shop it and deliver it in Los Cabos.</p><p><a href="/delivery">Delivery in Cabo</a><a class="alt" href="https://wa.me/${site.whatsappNumber}?text=Hi%2C%20I%27m%20looking%20for%20a%20product">Ask on WhatsApp</a></p></main></body></html>`;

/** Old source-store product images: gone, never served again. */
const isRetiredImage = (path: string) => /^\/products\/\d+\.webp$/.test(path);

export function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;
  const slug = path.startsWith("/product/") ? decodeURIComponent(path.slice("/product/".length)).replace(/\/$/, "") : null;
  if ((slug && !liveSlugs.has(slug)) || isRetiredImage(path)) {
    return new NextResponse(isRetiredImage(path) ? null : GONE_HTML, {
      status: 410,
      headers: { "content-type": "text/html; charset=utf-8", "x-robots-tag": "noindex", "cache-control": "public, max-age=3600" },
    });
  }
  return NextResponse.next();
}

export const config = { matcher: ["/product/:path*", "/products/:path*"] };
