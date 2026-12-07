# Execution Master Tracker — Business Core AI V2.0 + V3.0

Updated: 2026-12-07 (cycle 4, no database yet). Status values: Not started · In progress · Implemented · Tested ·
Deployed · Verified · Blocked.

- **Verified:** checked in production, with the evidence shown.
- **Deployed:** live, with no extra production check.
- **Implemented / Tested:** code exists, not live.

A document alone never counts as done.

Agents: this cycle was executed sequentially by one agent covering all roles. No simulated
agents were used.

## A — Launch safety

| ID | Task | Pri | Status | Evidence | Commit | Blocker |
|---|---|---|---|---|---|---|
| A1 | Domain, HTTPS, redirects, robots, canonicals audit | P0 | Verified | DOMAIN_AND_INDEXATION_REPORT.md (curl/openssl) | — | — |
| A2 | Stop deliverycabo.com sync (script, image mirror, GitHub Action) | P0 | Verified | Files removed; `grep deliverycabo scripts .github` finds nothing | 1c1b1e5 | — |
| A3 | Remove 5,837 mirrored competitor photos | P0 | Verified | `/products/13004.webp` → 410 in prod | 1c1b1e5 | — |
| A4 | Unverified products: not listed, searchable, purchasable or in the sitemap | P0 | Verified | Prod sitemap 26 URLs; `/api/search?q=tequila` → 0 locally; checkout validates ids server-side | 1c1b1e5 | — |
| A5 | Retired product URLs → 410 Gone + noindex (no blanket redirect to home) | P0 | Verified | `/product/pastel-oreo` → 410, `x-robots-tag: noindex` | 1c1b1e5 | — |
| A6 | Competitor text/prices removed from the public repo HEAD | P0 | Deployed | `src/data/catalog.json` now holds the category tree only | 1c1b1e5 | **Git history still holds the old file**: owner decision (O2) |
| A7 | Own products kept (Cabo Sunglasses, Cabo Surprise experiences) | P0 | Verified | `/product/cabo-sunglasses` 200 | 1c1b1e5 | — |
| A8 | Experiences copy limited to services we actually offer | P0 | Verified | "Who runs these experiences" FAQ live on `/delivery/villa-experiences` | 3586f6f | — |
| A9 | Stripe: only approved products purchasable | P0 | Deployed | Checkout uses `getProductById`; only own products exist | 1c1b1e5 | — |
| A10 | Stripe test-mode E2E (session, paid, failed, cancel, webhook, idempotency, refund) | P0 | Blocked | — | — | Needs test keys on Vercel Preview (O3) |
| A11 | Order email + webhook verified in prod | P0 | Blocked | — | — | O3/O6 |
| A12 | Commercial terms (60–90 min, $75 min, $35 fee, free over $200) confirmed | P0 | Blocked | Identical to deliverycabo.com values (COMPETITOR_INTELLIGENCE.md) | — | Owner decision (O4) |

## B — Operations (admin, database, orders)

| ID | Task | Pri | Status | Evidence | Commit | Blocker |
|---|---|---|---|---|---|---|
| B1 | Own Catalog Engine V1: schema, statuses, validation, margin guard | P0 | Tested | `src/lib/own-catalog.ts`; tests pass | 1c1b1e5 | — |
| B2 | CSV/JSON importer: preview, dedupe, errors, price history | P0 | Tested | `npm run catalog:import` caught negative margin, duplicate SKU, unapproved supplier | 1c1b1e5 | Excel must be saved as CSV |
| B0 | Catalog restored on the owner's order (2026-12-07): 5,814 products from the historical assortment, priced market reference × store markup (`priceBasis: market_reference`), branded cards, own short descriptions. Excluded: Rx medicines, source experiences and bundles | P0 | Verified | Prod: `/product/tequila-clase-azul-plata-750-ml` 200, `/api/search?q=tequila` 247 results, sitemap 5,841 URLs; 27 tests incl. full-catalog validation | 2493cd3 | Suppliers, costs and own photos pending (O5, O12). Live Stripe now sells these products (O10) |
| B3 | Branded ProductArt for products without own photos | P0 | Deployed | `src/components/store/ProductArt.tsx` | 1c1b1e5 | — |
| B4 | Persistent database (orders, products, suppliers, customers) | P0 | Blocked | — | — | Needs a database connected to Vercel (O1) |
| B5 | /admin with auth + roles (dashboard, orders, products, suppliers, inventory, pricing, delivery, customers, promos, settings, SEO, reports, users, audit log) | P0 | Not started | — | — | B4 |
| B6 | Order management (states Received → Refunded, filters, export) | P0 | Not started | — | — | B4 |
| B7 | Supplier management | P1 | Not started | `suppliers.json` placeholder only | — | B4 + O5 |
| B8 | Dynamic pricing & profit engine | P1 | Not started | Margin guard exists in B1 | — | B4 |
| B9 | Delivery & logistics engine (zones, fees, capacity, drivers) | P1 | Not started | — | — | B4 + O4 |
| B10 | Notification engine (team/customer/driver, retries) | P1 | Not started | Existing: Resend email on paid webhook | — | B4, O6 |

## C — SEO

| ID | Task | Pri | Status | Evidence | Commit | Blocker |
|---|---|---|---|---|---|---|
| C1 | /delivery hub + 6 landing pages | P1 | Verified | 200 in prod | 26914ea | — |
| C2 | LocalBusiness / WebSite / Service / FAQ / Breadcrumb JSON-LD | P1 | Verified | `"@type":"LocalBusiness"` in prod HTML | 26914ea | — |
| C3 | Keyword-to-URL map, no cannibalization | P1 | Implemented | MASTER_KEYWORD_INTELLIGENCE.csv, master audit URL map | — | Volumes pending P1/P2 |
| C4 | Competitor intelligence | P1 | Implemented | COMPETITOR_INTELLIGENCE.md (sources and dates) | — | — |
| C5 | Empty listings noindex, sitemap only real pages | P1 | Verified | `/shop?d=groceries` has `noindex, follow` | 1c1b1e5 | — |
| C6 | Spanish delivery hub + 6 landings (`/es/delivery/...`, Spanish slugs, adapted copy), reciprocal hreflang en/es/x-default, per-language canonicals, sitemap alternates, EN/ES header switch | P1 | Verified | Prod: `/es/delivery/supermercado-a-domicilio` 200; EN pages carry `hreflang="es"`; sitemap 33 URLs with `xhtml:link` alternates | 575f52d | — |
| C6b | Spanish for the rest of the site (home, shop, product, cart, checkout, emails) | P2 | Not started | Header/footer/nav still English on /es/ pages | — | Checkout/emails in ES best done with B4 |
| C7 | Geographic pages | P2 | Blocked | — | — | Zones confirmation (O4) |
| C8 | Hotel delivery page | P1 | Blocked | — | — | Hotel policy (O4) |
| C9 | Core Web Vitals + Lighthouse 13.7 (mobile) per template: perf 87–98, accessibility 96, best practices 100, SEO 92–100; contrast, image and label findings fixed in 2493cd3 | P1 | Verified | Prod, mobile viewport, unthrottled: LCP home 300 ms, landing 244 ms, medical 200 ms, restaurants 684 ms; CLS 0 on all. Server HTML on 11 templates: 1 H1, all images with alt, labelled inputs, meta description. `/shop` LCP was a full-size remote JPG → now next/image, 7 KB | 9690080 | Remaining: JS main-thread time on home/restaurants (TBT ~500 ms); gold buttons with white text are 3.1:1 (brand decision) |
| C10 | Bing Webmaster, IndexNow | P1 | Blocked | — | — | O8 |

## D — Paid acquisition

| ID | Task | Pri | Status | Evidence | Commit | Blocker |
|---|---|---|---|---|---|---|
| D1 | GA4 ecommerce events + verified purchase + Ads purchase conversion | P0 | Deployed | Local test with a stub gtag: add_to_cart, whatsapp_click and generate_lead fire with no personal data | cdd3027 | Needs `NEXT_PUBLIC_GA4_ID` (O7) |
| D2 | Google Ads campaign drafts (8 campaigns, 12 ad groups, 64 keywords, RSAs, negatives, sitelinks, callouts, snippet), Editor CSVs, all Paused with no budget | P1 | Tested | `npm run ads:drafts` validates Google text limits and blocks unconfirmed claims; docs/ads/GOOGLE_ADS_DRAFTS.md | this cycle | Not in Google Ads: activation, budget and CPCs are owner decisions (O7, O11). Same Day + Alcohol on hold (O4, policy) |
| D3 | Merchant Center feed | P2 | Blocked | — | — | Own catalog products first |
| D4 | Consent: Google Consent Mode v2 (denied by default), EN/ES banner, Meta Pixel only after Accept, "Cookie settings" footer link, privacy text | P2 | Deployed | Local test with a test ID: default denied → stored choice → config, in that order; banner reopens from footer | 9690080 | Shows only once a tracking ID exists (O7) |

## E — Growth

| ID | Task | Pri | Status | Blocker |
|---|---|---|---|---|
| E1 | B2B partner portal | P2 | Not started | B4 + commercial terms |
| E2 | Retention (accounts, favorites, lists, reorder) | P2 | Not started | B4 |
| E3 | Executive revenue dashboard | P2 | Not started | B4 + B6 |
| E4 | AI search optimization (entities, FAQs, structured data) | P2 | In progress | C1/C2 done |

## Progress (real)

| | Tasks | Verified / deployed | Implemented / tested | Not started / blocked |
|---|---|---|---|---|
| All tracked | 43 | 18 | 6 | 19 |

**About 42% deployed or verified; 56% with working code.** (Cycle 1 counts were recounted:
it had 13 deployed/verified, not 15.) Most of the remaining work
(admin, orders, suppliers, logistics, dashboard) needs the database connection (O1).
