# Blockers & Permissions

Items Claude cannot complete alone. Each lists who must act and what unblocks it.

## Decisions (owner)

| ID | Decision | Why it blocks | Options |
|---|---|---|---|
| D1 | What to do with the catalog copied from deliverycabo.com (5,840 products, photos, descriptions, prices) | Legal/IP, fulfilment and SEO risk (master audit P0-1) | (a) Take it offline now: noindex, out of the sitemap, not purchasable, sync Action disabled; keep the restaurants, villa stocking, medical and own products. (b) Keep it temporarily while we load our own catalog. (c) Replace it with a supplier catalog the owner has rights to. |
| D2 | Are live card payments intended right now? | Production uses a live Stripe key (`cs_live_` session) | Keep live and run a refunded real test, or switch Vercel Production to `sk_test_` until P0-1 is resolved |
| D3 | Real operational data | Needed before publishing hotel, area and same-day pages | Zones and fees by zone, daily capacity, hotel access policy, cut-off time for same-day delivery, refund and substitution policy |

## Access (owner adds in Vercel or invites; Claude never handles the keys)

| ID | What | Used for |
|---|---|---|
| P1 | Google Search Console (owner or full user on the `www` property) | Queries, coverage, sitemap status |
| P2 | Google Ads account + Keyword Planner | Real volumes and CPCs; campaign drafts (not activated without approval) |
| P3 | GA4 Measurement ID (`NEXT_PUBLIC_GA4_ID`), Google Ads ID + conversion label | Conversion tracking |
| P4 | Google Business Profile | Service-area listing, no invented address |
| P5 | Bing Webmaster Tools | Import from GSC, IndexNow |
| P6 | Confirmation that `RESEND_API_KEY`, `ORDER_EMAIL_TO` and `STRIPE_WEBHOOK_SECRET` are set in Production | Order notifications |

## Not done on purpose

- **Competitor matrix, keyword CSV, Ads plan with CPCs:** they need P1/P2 data. We will not
  publish invented search volumes, positions or CPCs.
- **Pages for private chef, bartender, concierge and business partners:** no evidence these
  services exist. They need D3.
- **Merchant Center feed:** it would submit the copied catalog. It waits on D1.
