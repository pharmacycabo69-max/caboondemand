// Old product URLs: retired ones (services and bundles we don't sell) answer 410 Gone with
// noindex, so search engines drop them; renamed ones 301 to the current URL. Everything else
// goes to the product page, which 404s for unknown slugs. The lists are small on purpose: the
// full catalog never ships to the edge.
import { NextResponse, type NextRequest } from "next/server";
import { site } from "@/config/site";
import legacy from "@/data/legacy-slugs.json";
import { checkAdminAuth } from "@/lib/admin/auth";

const retired = new Set<string>(legacy.retired);
const renamed = new Map<string, string>(Object.entries(legacy.renamed as Record<string, string>));

const GONE_HTML = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Product no longer available | Cabo On Demand</title><style>body{font-family:system-ui,sans-serif;background:#f7f3ea;color:#0b1b33;display:grid;place-items:center;min-height:100vh;margin:0;padding:24px;text-align:center}a{display:inline-block;margin:8px;padding:12px 22px;border-radius:999px;background:#0b1b33;color:#fff;text-decoration:none;font-weight:600}a.alt{background:#b08d57}</style></head><body><main><h1>This product is no longer available</h1><p>We can still get it for you: send us your list and we'll shop it and deliver it in Los Cabos.</p><p><a href="/delivery">Delivery in Cabo</a><a class="alt" href="https://wa.me/${site.whatsappNumber}?text=Hi%2C%20I%27m%20looking%20for%20a%20product">Ask on WhatsApp</a></p></main></body></html>`;

/** Old source-store product images: gone, never served again. */
const isRetiredImage = (path: string) => /^\/products\/\d+\.webp$/.test(path);

// /admin: password from ADMIN_USER / ADMIN_PASSWORD; without them it does not exist.
function admin(req: NextRequest) {
  const auth = checkAdminAuth(req.headers.get("authorization"), process.env.ADMIN_USER, process.env.ADMIN_PASSWORD);
  const headers = { "x-robots-tag": "noindex, nofollow", "cache-control": "no-store" };
  if (auth === "disabled") return new NextResponse("Not found", { status: 404, headers });
  if (auth === "denied") {
    return new NextResponse("Authentication required", {
      status: 401,
      headers: { ...headers, "www-authenticate": 'Basic realm="Cabo On Demand admin", charset="UTF-8"' },
    });
  }
  const res = NextResponse.next();
  for (const [k, v] of Object.entries(headers)) res.headers.set(k, v);
  return res;
}

export function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;
  if (path === "/admin" || path.startsWith("/admin/")) return admin(req);
  const slug = path.startsWith("/product/") ? decodeURIComponent(path.slice("/product/".length)).replace(/\/$/, "") : null;
  const to = slug ? renamed.get(slug) : undefined;
  if (to) return NextResponse.redirect(new URL(`/product/${to}`, req.url), 301);
  if ((slug && retired.has(slug)) || isRetiredImage(path)) {
    return new NextResponse(isRetiredImage(path) ? null : GONE_HTML, {
      status: 410,
      headers: { "content-type": "text/html; charset=utf-8", "x-robots-tag": "noindex", "cache-control": "public, max-age=3600" },
    });
  }
  return NextResponse.next();
}

export const config = { matcher: ["/product/:path*", "/products/:path*", "/admin", "/admin/:path*"] };
