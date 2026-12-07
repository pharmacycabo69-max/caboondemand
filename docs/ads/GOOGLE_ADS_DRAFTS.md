# Google Ads: campaign drafts (NOT ACTIVE)

**Status:** draft only. Nothing has been created in Google Ads, no budget has been committed and nothing is active.
Every campaign, ad group, keyword and ad in these files is exported as **Paused**, with an **empty budget**.

Source of truth: [`scripts/ads-drafts.ts`](../../scripts/ads-drafts.ts). To regenerate the CSVs:

```
npm run ads:drafts
```

Before writing anything, the script checks:

- Google's text limits: headline 30, description 90, path 15, sitelink 25/35, callout 25, snippet 25.
- RSA rules: 3–15 headlines, 2–4 descriptions, no duplicates.
- Unconfirmed claims. The run fails on any of these:
  - prices (`$` + number)
  - delivery times (minutes)
  - "best", "#1", "cheap"/"barato"

## Files (Google Ads Editor)

| File | Contents |
|---|---|
| `campaigns.csv` | 8 Search campaigns, Paused, no budget, Los Cabos geo, languages, hold notes |
| `keywords.csv` | 64 keywords × Exact + Phrase (128 rows), Final URL per ad group |
| `negative-keywords.csv` | 28 negatives for a shared list (applied to all campaigns), plus negatives per campaign |
| `responsive-search-ads.csv` | 1 RSA per ad group (12), EN or ES |
| `assets.csv` | 6 sitelinks, 6 callouts, 1 structured snippet (Services) |

Import: **Google Ads Editor → Account → Import → From file**, one file at a time, then review before **Post**.
The **Location** and **Hold** columns are notes. After importing, set the location in Editor as **Los Cabos Municipality, Baja California Sur** with the option *Presence or interest*.

## Campaigns

| # | Campaign | Ad groups | Landing | Languages | Status |
|---|---|---|---|---|---|
| 1 | Delivery Cabo | EN, ES | `/delivery`, `/es/delivery` | EN; ES | Draft |
| 2 | Grocery Delivery | EN, ES | `/delivery/grocery-delivery`, `/es/delivery/supermercado-a-domicilio` | EN; ES | Draft. The online shelf is empty, so it converts via WhatsApp |
| 3 | Villa Stocking | 1 | `/villa-stocking` | EN | Draft |
| 4 | Hotel Delivery | 1 | `/delivery` (there is no hotel page yet) | EN | Draft. Recommended: a hotel-specific landing page |
| 5 | Restaurant Delivery | 1 | `/restaurants` | EN | Draft. Copy says "picked up by our team", with no partnership claims |
| 6 | Flowers & Cakes | EN, ES | `/delivery/flower-cake-delivery`, `/es/...flores-y-pasteles...` | EN; ES | Draft |
| 7 | Same Day Delivery | 1 | `/delivery` | EN | **On hold until the owner confirms the times (O4)** |
| 8 | Vacation Essentials | Ice & Essentials, **Alcohol** | `/delivery/villa-essentials-delivery`, `/delivery/alcohol-delivery` | EN | Draft. **Alcohol is on hold** pending policy review |

Bidding: the draft is set to *Maximize clicks*, a starting placeholder only.

- Do not set a budget or CPC without the owner's approval and a Keyword Planner run.
- Once there are 30 or more conversions, switch to *Maximize conversions*.

Volumes and CPCs: **not estimated**. Keyword Planner needs access to the owner's account. None of these figures are invented here.

## Policies and sensitive areas

- **Pharmacy and medicine: excluded.**
  - Google requires a certification to advertise pharmacies and prescription drugs.
  - The shared negative list blocks: pharmacy, farmacia, prescription, receta médica, antibiotics, viagra, ozempic.
  - `/delivery/pharmacy-delivery` and `/medical` are not used as ad destinations.
  - Do not use remarketing on medical pages, and do not send any health information to Google Ads.
- **Alcohol: separate ad group, on hold.**
  - Before enabling, check Google's alcohol policy for Mexico.
  - The ads must not target minors or encourage excessive drinking.
  - Copy includes "Adults 18+ With ID" and "Enjoy responsibly".
  - Required: a working 18+ check at delivery.
- **Unconfirmed claims.**
  - The ads do not mention 60–90 min, the $35 delivery fee, free delivery over $200, or the $75 minimum. These are the same terms as the competitor and are pending O4.
  - Once the owner confirms them, add them as headlines and callouts. Same Day stays on hold until then.
- **Personal data.** No addresses, phone numbers or health data go to Google. Purchase conversions only send value and currency.

## Pre-launch checklist (owner)

1. Create or confirm the Google Ads account and link it to GA4 (O7).
2. Enter the variables in Vercel:
   - `NEXT_PUBLIC_GOOGLE_ADS_ID`
   - `NEXT_PUBLIC_GOOGLE_ADS_PURCHASE_LABEL`
   - `NEXT_PUBLIC_GOOGLE_ADS_CONVERSION_LABEL` (WhatsApp/phone lead)
3. Confirm the operating terms: times, fees, minimum and same-day (O4).
4. Run Keyword Planner for Los Cabos and set the daily budget per campaign (**owner decision**).
5. Import with Editor, review, and enable campaigns one by one.
