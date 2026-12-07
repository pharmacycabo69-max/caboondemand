# Owner Actions — consolidated (cycle 1, 2026-12-07)

Never paste keys or passwords in the chat. Every value goes into Vercel → Project
**caboondemand** → Settings → Environment Variables (or an integration connects it for you).

| # | What you do | Where | Unblocks |
|---|---|---|---|
| O1 | **Connect a database.** Vercel → Storage → Create → **Neon (Postgres)**. Link it to the project for Production and Preview; it sets `DATABASE_URL` automatically. | vercel.com | Admin, orders, suppliers, inventory, logistics, dashboard (B4–B10, E1–E3) |
| O2 | **Decide on the repository's history.** The repo is **public** and its git history still holds the old competitor catalog. Recommended: GitHub → repo → Settings → General → Danger Zone → **Change visibility → Private** (reversible; Vercel keeps deploying). Rewriting history is irreversible and is only done on your explicit order. | github.com | A6 |
| O3 | **Stripe test keys for Preview.** Stripe → Developers → API keys (Test mode). In Vercel, add for the **Preview** environment only: `STRIPE_SECRET_KEY` = test secret key and `STRIPE_WEBHOOK_SECRET` = signing secret of a test webhook pointing to the preview URL `/api/stripe/webhook`. | stripe.com, vercel.com | Full payment E2E test without real charges (A10) |
| O4 | **Confirm the operating terms** (reply in chat, no keys needed): zones served, fee per zone, minimum order, delivery hours, real delivery time, same-day cut-off, hotel delivery policy (lobby / room / concierge). Today the site shows 60–90 min, $75 minimum, $35 fee and free delivery over $200, the same numbers as deliverycabo.com. | chat | A12, C7, C8, B9, same-day/hotel keywords |
| O5 | **Your real suppliers** (reply in chat or send a CSV): name, contact, categories, ordering lead time. With approved suppliers, products can be imported with `npm run catalog:import`. | chat | Own catalog, B7, Merchant Center |
| O6 | **Check notification variables.** In Vercel → Environment Variables confirm `RESEND_API_KEY`, `ORDER_EMAIL_TO` and `STRIPE_WEBHOOK_SECRET` exist for Production. Do not share the values. | vercel.com | A11, B10 |
| O7 | **GA4.** analytics.google.com → Admin → Create property "Cabo On Demand" → Web stream `https://www.caboondemand.com` → copy the Measurement ID `G-…` → Vercel: `NEXT_PUBLIC_GA4_ID`. Optional Google Ads: `NEXT_PUBLIC_GOOGLE_ADS_ID` (`AW-…`) and `NEXT_PUBLIC_GOOGLE_ADS_PURCHASE_LABEL`. Then redeploy. | analytics.google.com, vercel.com | D1 live tracking |
| O8 | **Search Console + Bing.** Confirm the `www` property is verified. Then Performance → Search results → last 3 months → Export → CSV, and put the file in the project folder so it can be read. Bing Webmaster Tools → Import from Google Search Console. | search.google.com, bing.com/webmasters | Real keyword data, C10 |
| O9 | **Google Business Profile** as a service-area business (no public address). business.google.com → add business → "I deliver goods and services to my customers" → choose zones. | business.google.com | "near me" searches, Maps |
| O10 | **Live payments.** Production still uses a live Stripe key. Only own products (sunglasses, Cabo Surprise) can be bought today. Keep it live, or switch Production to test keys until the own catalog exists. | vercel.com | Decision only |
