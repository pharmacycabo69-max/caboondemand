# Cabo On Demand — caboondemand.com

Next.js 15 + Tailwind 4 store for delivery in Los Cabos: groceries, wine & spirits,
pharmacy & care, celebrations (flowers, cakes, balloons) and experiences, plus the
medical services page (`/medical`: doctor, IV therapy, labs).

## Run locally

```bash
npm ci
cp .env.example .env.local   # fill in TEST keys only
npm run dev                  # http://localhost:3000
npm test                     # unit tests (order rules, catalog integrity)
npm run build
```

## How it works

| Route | What |
| --- | --- |
| `/` | Store home: departments and product shelves |
| `/shop?d=&c=&q=&page=` | Catalog with department, category, search and pagination |
| `/product/[slug]` | Product page (JSON-LD Product) |
| `/cart`, `/checkout` | Cart (localStorage) and checkout |
| `/api/checkout` | Creates a Stripe Checkout Session; prices come from the server catalog |
| `/medical` | Original Cabo On Demand medical landing |

- **Checkout options:** pay by card (Stripe Checkout, test mode) or send the order on
  WhatsApp (pre-filled message with items, total and delivery details).
- **Rules:** $75 minimum order; alcohol requires an 18+ / ID confirmation; experiences
  and items without a price are booked on WhatsApp. Settings live in `src/config/store.ts`.
- **Stripe safety:** without `STRIPE_SECRET_KEY` card payment is disabled; live keys
  (`sk_live_…`) are refused unless `STRIPE_ALLOW_LIVE=true`.

## Catalog

`src/data/catalog.json` holds the public catalog (products, categories, image URLs)
imported from the deliverycabo.com WooCommerce Store API. No orders, customers or
credentials are read.

- Refresh: `npm run sync:catalog`, or run the **Sync catalog** GitHub Action
  (Actions tab → Run workflow), which commits the updated file to the branch.
- Cigarettes & vapes are excluded on import.
- Product images are mirrored to `public/products/<id>.webp` (max 600 px, WebP)
  by `npm run mirror:images`, and served from caboondemand.com. The Action runs
  sync + mirror together; `src/data/image-manifest.json` skips unchanged images.
