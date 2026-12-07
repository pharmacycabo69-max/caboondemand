# Cabo On Demand — Master Audit

Audit date: 2026-12-07. Repo `pharmacycabo69-max/caboondemand` (Next.js 15 on Vercel), production
at https://www.caboondemand.com, commit 4a543df. Every finding has evidence. Nothing here is
assumed.

Priorities: **P0** blocks launch or creates legal/financial risk · **P1** SEO/conversion ·
**P2** growth · **P3** nice to have.

---

## P0 — Launch blockers

### P0-1. The whole store catalog is copied from deliverycabo.com, a competitor

The owner has confirmed that DeliveryCabo.com is not our business and must be treated as a
competitor. Today the store depends on it completely:

| Evidence | Detail |
|---|---|
| `scripts/sync-catalog.mjs` | Pulls products, categories, prices and image URLs from `https://deliverycabo.com` (WooCommerce Store API) |
| `.github/workflows/sync-catalog.yml` | GitHub Action that refreshes that copy and commits it |
| `src/data/catalog.json` | `source: https://deliverycabo.com`, 5,840 products (5,830 in stock), 5,837 with an image from `deliverycabo.com/wp-content/uploads/...` |
| `scripts/mirror-images.mjs` + `public/products/` | 5,837 of their product photos re-hosted on our domain (84 MB) |
| `src/config/store.ts` | Minimum order "same rule as deliverycabo.com"; prices = their price × 1.10 (+20% wine/tequila) |
| Product descriptions | Copied text (for example, one cake said "coordinate … with Delivery Cabo"; cleaned in 4a543df) |

**Risks:**
1. **Legal and intellectual property.** We publish another business's photos, descriptions and
   prices as our own.
2. **Operational.** Each product we sell must be bought from someone. If that someone is the
   competitor, we depend on their stock and prices. If not, we sell items we may not have.
3. **SEO.** About 5,840 pages duplicate content that already exists on deliverycabo.com.
   Google usually ranks the original source, not the copy.

**Fix (owner decision required, see BLOCKERS_AND_PERMISSIONS.md D1):**
- Disable the sync Action.
- Build our own catalog from our real suppliers, using our own or licensed photos and our own
  prices.
- Until then, either take the copied catalog offline (`noindex`, out of the sitemap, not
  purchasable) or keep it but stop marketing it.

**Status:** not changed. Removing or hiding 5,840 products is the owner's decision.
**Validation:** after the fix, `grep -r deliverycabo src scripts .github` returns nothing, and
no URL in `/sitemap.xml` comes from the copied catalog.

### P0-2. Card payments in production are LIVE

**Evidence:** a QA request to `POST /api/checkout` (customer "QA Test (do not fulfill)",
40 × water) returned a `https://checkout.stripe.com/c/pay/cs_live_…` session. So production
runs with a live Stripe key and `STRIPE_ALLOW_LIVE=true`.

**Impact:**
- **No charge was made by this test.** The session was never paid and Stripe expires it
  automatically after 24 h.
- **The real risk:** customers can pay real money today for items from the copied catalog
  (P0-1).
- **Unverified pieces:** we have not shown that order emails (`RESEND_API_KEY`,
  `ORDER_EMAIL_TO`) and the webhook (`STRIPE_WEBHOOK_SECRET`) work in production.

**Fix:**
- Confirm live payments are intended.
- Run an end-to-end test in a Stripe test deployment (Vercel Preview with `sk_test_` keys)
  covering payment, webhook, order email and success page.
- Then do one small real order that the owner refunds, covering capture, email received and
  refund.

**Status:** pending owner (D2).

### P0-3. No analytics or conversion tracking in production

**Evidence:** the production HTML loads no `googletagmanager`, `gtag`, GA4 `G-` ID or Meta
Pixel.

**Current state:**
- The code supports a Google Ads ID and a Meta Pixel (`src/components/Tracking.tsx`), but no
  ID is set in Vercel.
- There is no GA4.
- The only events are WhatsApp and call clicks (`trackContact`).

**Fix:**
1. Add a GA4 Measurement ID.
2. Implement `view_item`, `search`, `add_to_cart`, `begin_checkout`, `purchase` (server
   confirmed, de-duplicated by order id), `generate_lead`, `whatsapp_click` and
   `phone_click`.
3. Fire the Ads conversion on `purchase`.

Needs IDs from the owner (P3 in the permissions list).

---

## Done and verified (this session)

| Area | State | Evidence |
|---|---|---|
| Domain, HTTPS, redirects, robots, sitemap, canonicals | OK | DOMAIN_AND_INDEXATION_REPORT.md |
| Home | Hero, departments, concierge services, shelves, "Delivery in Cabo" section + FAQ | 200, H1 rendered on the server |
| `/delivery` hub + 6 landing pages (grocery, alcohol, pharmacy, flowers & cakes, experiences, ice & essentials) | Published | 200 each, in the sitemap |
| Structured data | LocalBusiness (service area, no invented address), WebSite + SearchAction, Service, FAQPage, BreadcrumbList, Product | Home HTML contains `"@type":"LocalBusiness"` |
| `/restaurants` | 13 restaurants, cuisine photos (Unsplash), Menu links | 200 |
| `/villa-stocking` | Bundles, one-click add-to-cart, FAQ | 200 |
| `/medical`, `/engagement-rings`, `/legal` | Published | 200 |
| Cart, checkout | Cart persists; guest checkout with name, WhatsApp, address, zone, date + 2-hour window, notes, age confirmation, tip; server re-prices everything; Stripe Checkout | Validation errors returned correctly; live session created (P0-2) |
| WhatsApp | Floating button + contextual links | On every page except /checkout |
| Product URLs | Brand of the source store removed; old URLs 308 | `/product/pastel-oreo-en-cabo-deliverycabo-com` → `/product/pastel-oreo` |

## Not built / not verified

| Item | Priority | Note |
|---|---|---|
| Own catalog (products, photos, prices, suppliers) | P0 | See P0-1 |
| End-to-end order test (webhook + email) | P0 | See P0-2 |
| GA4 + purchase conversion | P0 | See P0-3 |
| Order status / admin panel for orders | P1 | Orders exist only as Stripe payments + email; no back office |
| Zone-based delivery fees | P1 | Flat $35, free from $200 |
| Map pin / hotel-or-villa field / guest count | P1 | Free-text address + notes only |
| Spanish version (hreflang) | P1 | Site is English only; "delivery a domicilio Cabo" and "supermercado a domicilio" need Spanish pages |
| Hotel delivery page, delivery areas page | P1 | Only if the operation confirms hotel access rules and the zones served |
| Google Business Profile (service-area business) | P1 | Owner must create and verify it |
| Bing Webmaster Tools, IndexNow | P1 | Owner access |
| Merchant Center feed | P2 | Only once the catalog is our own (P0-1) |
| B2B page (property managers, Airbnb hosts) | P2 | Needs commercial terms from the owner |
| Keyword volumes, CPCs, competitor matrix | P1 | Need Keyword Planner / Search Console access; we will not invent numbers |

## Proposed URL map (no cannibalization)

| Intent | URL | Status |
|---|---|---|
| delivery cabo, cabo delivery, delivery los cabos | `/` (brand + general) and `/delivery` (hub) | Live |
| grocery delivery cabo / san jose / near me | `/delivery/grocery-delivery` | Live |
| villa stocking, pre-arrival groceries | `/villa-stocking` | Live |
| alcohol / liquor delivery cabo | `/delivery/alcohol-delivery` | Live |
| pharmacy delivery cabo | `/delivery/pharmacy-delivery` (products) and `/medical` (doctor, IV) | Live |
| flower / cake / balloon / birthday delivery | `/delivery/flower-cake-delivery` | Live |
| in-villa massage, proposal packages | `/delivery/villa-experiences` | Live |
| ice / beach essentials delivery | `/delivery/villa-essentials-delivery` | Live |
| restaurant delivery cabo | `/restaurants` | Live |
| hotel delivery cabo | `/delivery/hotel-delivery` | To build after the operation confirms the hotel policy |
| delivery cabo san lucas / san jose del cabo | `/delivery/cabo-san-lucas`, `/delivery/san-jose-del-cabo` | To build with real zone data |
| private chef, bartender, concierge | none | Do not publish until the service exists |
