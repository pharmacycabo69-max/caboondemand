// Google Ads DRAFTS for Cabo On Demand. Nothing here is live: every campaign is exported Paused,
// with no budget, for the owner to review and import with Google Ads Editor.
//
//   npm run ads:drafts        → validates every text against Google's limits and writes docs/ads/*.csv
//
// Rules: no prices, delivery times or fees in ads until the owner confirms them (O4); no medical or
// prescription keywords; alcohol only in its own ad group so it can be held for policy review.
import { mkdirSync, writeFileSync } from "node:fs";

const SITE = "https://www.caboondemand.com";
const OUT = "docs/ads";

type Match = "Exact" | "Phrase";
type AdGroup = {
  name: string;
  url: string;
  lang: "en" | "es";
  keywords: string[];
  headlines: string[];
  descriptions: string[];
  path: [string, string?];
  /** Why this ad group needs a decision before it can run. */
  hold?: string;
};
type Campaign = { name: string; goal: string; languages: string; adGroups: AdGroup[]; negatives: string[]; hold?: string };

const LIMITS = { headline: 30, description: 90, path: 15, sitelink: 25, sitelinkLine: 35, callout: 25, snippet: 25 };

// Shared headlines, added to every English ad group after its own.
const H_EN = ["Villas, Hotels & Yachts", "English & Spanish Service", "Order Online or on WhatsApp", "Cabo San Lucas & San José"];
const H_ES = ["Villas, hoteles y yates", "Pide en línea o WhatsApp", "Cabo San Lucas y San José", "Atención en español"];

const campaigns: Campaign[] = [
  {
    name: "COD | Delivery Cabo",
    goal: "Generic 'delivery in Cabo' searches → the delivery hub, in English and Spanish.",
    languages: "English; Spanish",
    negatives: [],
    adGroups: [
      {
        name: "Delivery Cabo | EN",
        url: "/delivery",
        lang: "en",
        path: ["delivery", "cabo"],
        keywords: ["delivery cabo", "cabo delivery", "delivery cabo san lucas", "cabo san lucas delivery", "delivery los cabos", "delivery san jose del cabo", "delivery service cabo", "concierge delivery cabo"],
        headlines: ["Delivery in Cabo", "Cabo San Lucas Delivery", "Anything Delivered in Cabo", "Groceries, Drinks & More", "Delivery to Your Villa", "One Team, All of Los Cabos"],
        descriptions: [
          "Groceries, drinks, flowers, cakes and restaurant dinners delivered across Los Cabos.",
          "Villas, condos, hotels and yachts in Cabo San Lucas, San José and the Corridor.",
          "Order online or send your list on WhatsApp. English and Spanish, prices in USD.",
          "Schedule your delivery up to 90 days ahead. Pay by card or on delivery.",
        ],
      },
      {
        name: "Delivery Cabo | ES",
        url: "/es/delivery",
        lang: "es",
        path: ["a-domicilio", "cabo"],
        keywords: ["delivery a domicilio cabo", "servicio a domicilio los cabos", "servicio a domicilio cabo san lucas", "entregas a domicilio san jose del cabo", "mandados cabo san lucas"],
        headlines: ["Servicio a domicilio en Cabo", "Delivery en Cabo San Lucas", "Súper, bebidas y más", "Todo a tu villa u hotel", "Entregas en todo Los Cabos"],
        descriptions: [
          "Súper, bebidas, flores, pasteles y comida de restaurantes a domicilio en Los Cabos.",
          "Entregamos en villas, condominios, hoteles y yates de Cabo San Lucas y San José.",
          "Pide en línea o mándanos tu lista por WhatsApp. Te atendemos en español.",
          "Programa tu entrega con hasta 90 días de anticipación. Paga con tarjeta o al recibir.",
        ],
      },
    ],
  },
  {
    name: "COD | Grocery Delivery",
    goal: "Grocery delivery searches → grocery landing (EN/ES), which links to the online grocery shelf; WhatsApp lists also convert.",
    languages: "English; Spanish",
    negatives: ["recipe", "receta", "coupon", "cupón", "wholesale", "mayoreo"],
    adGroups: [
      {
        name: "Grocery | EN",
        url: "/delivery/grocery-delivery",
        lang: "en",
        path: ["grocery", "delivery"],
        keywords: ["grocery delivery cabo", "cabo grocery delivery", "grocery delivery cabo san lucas", "grocery delivery san jose del cabo", "grocery delivery los cabos", "supermarket delivery cabo"],
        headlines: ["Grocery Delivery in Cabo", "Cabo Grocery Delivery", "Groceries to Your Villa", "Produce, Meat & Drinks", "Send Us Your Grocery List"],
        descriptions: [
          "Fresh produce, meat, dairy, snacks and drinks delivered to your villa or hotel in Cabo.",
          "Send your list on WhatsApp. We confirm substitutes with you before buying.",
          "Order before you land and choose your arrival day. English and Spanish service.",
        ],
      },
      {
        name: "Grocery | ES",
        url: "/es/delivery/supermercado-a-domicilio",
        lang: "es",
        path: ["supermercado"],
        keywords: ["supermercado a domicilio cabo", "super a domicilio cabo san lucas", "despensa a domicilio los cabos", "supermercado a domicilio san jose del cabo"],
        headlines: ["Súper a domicilio en Cabo", "Supermercado a domicilio", "Mándanos tu lista", "Frutas, carnes y bebidas"],
        descriptions: [
          "Frutas y verduras, carnes, lácteos, botanas y bebidas hasta tu villa u hotel en Cabo.",
          "Mándanos tu lista por WhatsApp y te confirmamos cualquier cambio antes de comprar.",
          "Entregamos en Cabo San Lucas, San José del Cabo y el Corredor Turístico.",
        ],
      },
    ],
  },
  {
    name: "COD | Villa Stocking",
    goal: "Pre-arrival stocking for villas and vacation rentals → /villa-stocking.",
    languages: "English",
    negatives: ["villa for sale", "villa rental", "rent", "airbnb host"],
    adGroups: [
      {
        name: "Villa Stocking",
        url: "/villa-stocking",
        lang: "en",
        path: ["villa", "stocking"],
        keywords: ["villa stocking cabo", "villa pre stocking cabo", "pre arrival grocery delivery cabo", "stock my villa cabo", "vacation rental grocery delivery cabo", "cabo villa grocery delivery", "airbnb grocery delivery cabo"],
        headlines: ["Villa Stocking in Cabo", "Stocked Fridge on Arrival", "Pre-Arrival Grocery Service", "Your Villa, Ready", "Groceries Before You Land"],
        descriptions: [
          "Groceries and drinks waiting in the fridge when you arrive at your Cabo villa.",
          "Send your list and arrival day. We shop, deliver and coordinate with your host.",
          "For villas, condos and vacation rentals in Cabo San Lucas, San José and the Corridor.",
        ],
      },
    ],
  },
  {
    name: "COD | Hotel Delivery",
    goal: "Guests already in a hotel or resort → hotel delivery landing (EN/ES).",
    languages: "English; Spanish",
    negatives: ["hotel booking", "hotel deals", "cheap hotels", "all inclusive"],
    adGroups: [
      {
        name: "Hotel & Resort",
        url: "/delivery/hotel-delivery",
        lang: "en",
        path: ["delivery", "hotel"],
        keywords: ["hotel delivery cabo", "resort delivery cabo", "grocery delivery to hotel cabo", "delivery to my hotel cabo", "delivery to resort cabo san lucas"],
        headlines: ["Delivery to Your Cabo Hotel", "Hotel & Resort Delivery", "We Deliver to Your Resort", "Snacks, Drinks & Essentials"],
        descriptions: [
          "Snacks, drinks, flowers and essentials delivered to hotels and resorts in Los Cabos.",
          "We coordinate with the front desk or concierge. Order online or on WhatsApp.",
          "Cabo San Lucas, San José del Cabo and the Tourist Corridor. English and Spanish.",
        ],
      },
      {
        name: "Hotel | ES",
        url: "/es/delivery/entrega-en-hoteles",
        lang: "es",
        path: ["hotel"],
        keywords: ["entrega a domicilio hotel cabo", "servicio a domicilio hotel cabo san lucas", "delivery a hotel los cabos"],
        headlines: ["Entrega en tu hotel en Cabo", "A domicilio a tu resort", "Botanas, bebidas y más", "Mándanos tu lista"],
        descriptions: [
          "Botanas, bebidas, bloqueador y esenciales hasta tu hotel o resort en Los Cabos.",
          "Coordinamos con la recepción o el concierge. Pide en línea o por WhatsApp.",
          "Cabo San Lucas, San José del Cabo y el Corredor Turístico.",
        ],
      },
    ],
  },
  {
    name: "COD | Restaurant Delivery",
    goal: "Restaurant food delivery → /restaurants (our team picks up; no partnership claims).",
    languages: "English",
    negatives: ["menu prices", "reservations", "jobs", "uber eats driver"],
    adGroups: [
      {
        name: "Restaurant Delivery",
        url: "/restaurants",
        lang: "en",
        path: ["restaurants"],
        keywords: ["restaurant delivery cabo", "food delivery cabo", "food delivery cabo san lucas", "dinner delivery cabo", "restaurant delivery san jose del cabo"],
        headlines: ["Restaurant Delivery in Cabo", "Dinner Delivered to Your Villa", "Cabo Food Delivery", "Order on WhatsApp"],
        descriptions: [
          "Dinner from Cabo restaurants, picked up by our team and delivered to your villa.",
          "Tell us the restaurant and your order on WhatsApp. We quote before you order.",
          "Villas, condos, hotels and yachts in Cabo San Lucas, San José and the Corridor.",
        ],
      },
    ],
  },
  {
    name: "COD | Flowers & Cakes",
    goal: "Birthday, anniversary and proposal deliveries → flowers & cakes landing (EN/ES).",
    languages: "English; Spanish",
    negatives: ["wholesale", "mayoreo", "recipe", "receta", "classes", "cursos"],
    adGroups: [
      {
        name: "Flowers & Cakes | EN",
        url: "/delivery/flower-cake-delivery",
        lang: "en",
        path: ["flowers", "cakes"],
        keywords: ["flower delivery cabo", "flower delivery cabo san lucas", "cake delivery cabo", "birthday cake delivery cabo", "balloon delivery cabo", "gift delivery cabo"],
        headlines: ["Flower Delivery in Cabo", "Birthday Cakes Delivered", "Flowers, Cakes & Balloons", "Plan a Cabo Surprise"],
        descriptions: [
          "Bouquets, birthday cakes and balloons delivered to your villa, hotel or yacht in Cabo.",
          "Choose the date and delivery window. Planning a surprise? We time it with you.",
          "For hotels we coordinate with the front desk. English and Spanish service.",
        ],
      },
      {
        name: "Flowers & Cakes | ES",
        url: "/es/delivery/flores-y-pasteles-a-domicilio",
        lang: "es",
        path: ["flores", "pasteles"],
        keywords: ["flores a domicilio cabo san lucas", "pasteles a domicilio cabo", "globos a domicilio cabo", "regalos a domicilio los cabos"],
        headlines: ["Flores a domicilio en Cabo", "Pasteles a domicilio", "Flores, pasteles y globos", "Prepara una sorpresa"],
        descriptions: [
          "Ramos, pasteles de cumpleaños y globos hasta tu villa, hotel o yate en Los Cabos.",
          "Elige fecha y horario de entrega. ¿Preparas una sorpresa? Coordinamos la hora.",
          "En hoteles coordinamos con la recepción o el concierge. Pide por WhatsApp.",
        ],
      },
    ],
  },
  {
    name: "COD | Same Day Delivery",
    hold: "Do not enable until the owner confirms same-day cut-off times and capacity (owner action O4).",
    goal: "Urgent / same-day searches → delivery hub.",
    languages: "English",
    negatives: ["shipping", "parcel", "package tracking"],
    adGroups: [
      {
        name: "Same Day",
        url: "/delivery",
        lang: "en",
        path: ["delivery", "today"],
        keywords: ["same day delivery cabo", "express delivery cabo", "fast delivery cabo san lucas", "same day grocery delivery cabo"],
        headlines: ["Same-Day Delivery in Cabo", "Need It Today in Cabo?", "Order Now, Delivered Today"],
        descriptions: [
          "Groceries, drinks and essentials delivered today across Los Cabos. Order online.",
          "Send your list on WhatsApp and we confirm the delivery time before you pay.",
        ],
      },
    ],
  },
  {
    name: "COD | Vacation Essentials",
    goal: "Ice, beach gear and drinks for the villa → essentials landing; alcohol in its own held ad group.",
    languages: "English",
    negatives: ["ice maker", "ice machine", "dry ice", "ice cream", "water heater", "water filter"],
    adGroups: [
      {
        name: "Ice & Essentials",
        url: "/delivery/villa-essentials-delivery",
        lang: "en",
        path: ["essentials"],
        keywords: ["ice delivery cabo", "beach essentials delivery cabo", "water delivery cabo", "cooler delivery cabo", "beach gear delivery cabo"],
        headlines: ["Ice Delivery in Cabo", "Ice & Beach Essentials", "Coolers, Ice & Beach Gear", "Villa Essentials Delivered"],
        descriptions: [
          "Bags of ice, coolers, beach gear, paper goods and cleaning supplies to your villa.",
          "Add ice to any order and we bring it with your drinks and groceries.",
          "Villas, condos and yachts in Cabo San Lucas, San José and the Corridor.",
        ],
      },
      {
        name: "Alcohol Delivery",
        hold: "Alcohol ads: confirm Google's alcohol policy for Mexico and the 18+ ID check before enabling. Never target or appeal to minors.",
        url: "/delivery/alcohol-delivery",
        lang: "en",
        path: ["alcohol", "delivery"],
        keywords: ["alcohol delivery cabo", "tequila delivery cabo", "beer delivery cabo", "liquor delivery cabo san lucas", "wine delivery cabo"],
        headlines: ["Alcohol Delivery in Cabo", "Tequila, Beer & Wine", "Drinks to Your Villa", "Adults 18+ With ID"],
        descriptions: [
          "Tequila, mezcal, beer, wine and mixers delivered to your villa, hotel or yacht.",
          "Adults 18+ only. The person receiving the order shows a valid ID at delivery.",
          "Add ice and limes to your order. Order online or on WhatsApp. Enjoy responsibly.",
        ],
      },
    ],
  },
];

/** Account-level negatives (shared list): jobs, parcel shipping and anything medical or prescription. */
const sharedNegatives = [
  "jobs", "job", "hiring", "salary", "empleo", "trabajo", "vacante", "vacantes", "repartidor", "driver",
  "dhl", "fedex", "ups", "estafeta", "paqueteria", "paquetería", "parcel", "package", "shipping to us",
  "prescription", "receta médica", "antibiotics", "antibióticos", "viagra", "ozempic", "pharmacy", "farmacia",
  "app download",
];

const sitelinks = [
  { text: "Grocery delivery", d1: "Produce, meat, dairy and drinks", d2: "Delivered to your villa or hotel", url: "/delivery/grocery-delivery" },
  { text: "Villa stocking", d1: "A stocked fridge when you arrive", d2: "Send your list and arrival day", url: "/villa-stocking" },
  { text: "Restaurant delivery", d1: "Dinner from Cabo restaurants", d2: "Picked up by our team", url: "/restaurants" },
  { text: "Flowers & cakes", d1: "Birthdays and anniversaries", d2: "Pick the date and time", url: "/delivery/flower-cake-delivery" },
  { text: "Ice & essentials", d1: "Ice, coolers and beach gear", d2: "Added to any order", url: "/delivery/villa-essentials-delivery" },
  { text: "En español", d1: "Servicio a domicilio en Cabo", d2: "Te atendemos en español", url: "/es/delivery" },
];
const callouts = ["Villas, Hotels & Yachts", "English & Spanish", "Order on WhatsApp", "Prices in USD", "Schedule Ahead", "Card or Pay on Delivery"];
const snippet = { header: "Services", values: ["Groceries", "Drinks", "Flowers & Cakes", "Restaurant Delivery", "Villa Stocking", "Ice & Essentials"] };

// ── Validation ────────────────────────────────────────────────────────────────
const errors: string[] = [];
const check = (kind: keyof typeof LIMITS, text: string, where: string) => {
  if (text.length > LIMITS[kind]) errors.push(`${where}: ${kind} "${text}" is ${text.length} > ${LIMITS[kind]}`);
};
const banned = [/\$\s?\d/, /\bmin(ute)?s?\b/i, /minutos/i, /\bbest\b/i, /#1/, /\bcheap/i, /barat/i];

for (const c of campaigns) {
  for (const g of c.adGroups) {
    const where = `${c.name} / ${g.name}`;
    const headlines = [...g.headlines, ...(g.lang === "es" ? H_ES : H_EN)];
    if (headlines.length < 3 || headlines.length > 15) errors.push(`${where}: ${headlines.length} headlines`);
    if (g.descriptions.length < 2 || g.descriptions.length > 4) errors.push(`${where}: ${g.descriptions.length} descriptions`);
    if (new Set(headlines).size !== headlines.length) errors.push(`${where}: duplicate headline`);
    headlines.forEach((h) => check("headline", h, where));
    g.descriptions.forEach((d) => check("description", d, where));
    g.path.forEach((p) => p && check("path", p, where));
    for (const t of [...headlines, ...g.descriptions]) if (banned.some((re) => re.test(t))) errors.push(`${where}: unconfirmed claim in "${t}"`);
  }
}
for (const s of sitelinks) {
  check("sitelink", s.text, "sitelink");
  check("sitelinkLine", s.d1, "sitelink");
  check("sitelinkLine", s.d2, "sitelink");
}
callouts.forEach((c) => check("callout", c, "callout"));
snippet.values.forEach((v) => check("snippet", v, "snippet"));

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

// ── Export (Google Ads Editor column names) ───────────────────────────────────
const csv = (rows: (string | number)[][]) =>
  rows.map((r) => r.map((v) => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v))).join(",")).join("\n") + "\n";
const url = (path: string) => SITE + path;
const match: Match[] = ["Exact", "Phrase"];

mkdirSync(OUT, { recursive: true });

writeFileSync(
  `${OUT}/campaigns.csv`,
  csv([
    ["Campaign", "Campaign Type", "Campaign Status", "Budget", "Bid Strategy Type", "Networks", "Languages", "Location", "Location targeting", "Hold", "Goal"],
    ...campaigns.map((c) => [
      c.name, "Search", "Paused", "", "Maximize clicks", "Google search", c.languages,
      "Los Cabos, Baja California Sur, Mexico", "Presence or interest", c.hold ?? "", c.goal,
    ]),
  ]),
);

writeFileSync(
  `${OUT}/keywords.csv`,
  csv([
    ["Campaign", "Ad Group", "Keyword", "Criterion Type", "Final URL", "Status", "Hold"],
    ...campaigns.flatMap((c) =>
      c.adGroups.flatMap((g) => g.keywords.flatMap((k) => match.map((m) => [c.name, g.name, k, m, url(g.url), "Paused", g.hold ?? c.hold ?? ""]))),
    ),
  ]),
);

writeFileSync(
  `${OUT}/negative-keywords.csv`,
  csv([
    ["Campaign", "Keyword", "Criterion Type", "Scope"],
    ...sharedNegatives.map((k) => ["", k, "Negative Phrase", "Shared list: COD negatives (apply to all campaigns)"]),
    ...campaigns.flatMap((c) => c.negatives.map((k) => [c.name, k, "Negative Phrase", "Campaign"])),
  ]),
);

const headerAds = ["Campaign", "Ad Group", "Ad type", ...Array.from({ length: 15 }, (_, i) => `Headline ${i + 1}`), ...Array.from({ length: 4 }, (_, i) => `Description ${i + 1}`), "Path 1", "Path 2", "Final URL", "Status"];
writeFileSync(
  `${OUT}/responsive-search-ads.csv`,
  csv([
    headerAds,
    ...campaigns.flatMap((c) =>
      c.adGroups.map((g) => {
        const h = [...g.headlines, ...(g.lang === "es" ? H_ES : H_EN)];
        return [c.name, g.name, "Responsive search ad", ...Array.from({ length: 15 }, (_, i) => h[i] ?? ""), ...Array.from({ length: 4 }, (_, i) => g.descriptions[i] ?? ""), g.path[0], g.path[1] ?? "", url(g.url), "Paused"];
      }),
    ),
  ]),
);

writeFileSync(
  `${OUT}/assets.csv`,
  csv([
    ["Asset type", "Text / Header", "Description 1 / Values", "Description 2", "Final URL"],
    ...sitelinks.map((s) => ["Sitelink", s.text, s.d1, s.d2, url(s.url)]),
    ...callouts.map((c) => ["Callout", c, "", "", ""]),
    ["Structured snippet", snippet.header, snippet.values.join("; "), "", ""],
  ]),
);

const kwCount = campaigns.reduce((n, c) => n + c.adGroups.reduce((m, g) => m + g.keywords.length, 0), 0);
console.log(`OK: ${campaigns.length} campaigns, ${campaigns.reduce((n, c) => n + c.adGroups.length, 0)} ad groups, ${kwCount} keywords (×2 match types), ${sharedNegatives.length} shared negatives. Written to ${OUT}/`);
