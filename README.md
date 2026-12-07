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

Own Catalog Engine V1 (the store no longer imports any third-party catalog):

- `src/data/catalog.json`: category tree only.
- `src/data/own-catalog.json`: our approved products (schema and rules in `src/lib/own-catalog.ts`).
  Only `published` products are sold; `out_of_stock` and `on_request` are shown but not sold.
- `src/data/suppliers.json`: approved suppliers. Every product needs one.
- Import: `npm run catalog:import -- products.csv` (preview), add `--apply` to write. Template:
  `docs/catalog/own-catalog-template.csv`. Price changes are logged to `src/data/price-history.json`.
- Product photos go in `public/photos/products/`, with `imageRights` recorded per product. Products
  without a photo show the branded ProductArt card.
- Retired product URLs answer 410 Gone with noindex (`src/middleware.ts`).
