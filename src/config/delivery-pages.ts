// SEO landing pages for "<thing> delivery in Cabo" searches, served at /delivery/<slug>.
// Each one targets a search intent, links to the matching shop department and is listed in
// the sitemap, the footer and the /delivery hub. Keep copy factual: no ratings or claims we
// can't back.
import { store, type DepartmentSlug } from "./store.ts";

const usd = (cents: number) => "$" + cents / 100;

export type Faq = { q: string; a: string };

export type DeliveryPage = {
  slug: string;
  dept: DepartmentSlug;
  /** Short name for links and cards, e.g. "Grocery delivery". */
  name: string;
  /** <title>, without the "| Cabo On Demand" suffix. */
  title: string;
  description: string;
  h1: string;
  h1Accent: string;
  intro: string;
  /** What people search for and we carry, shown as a list. */
  items: string[];
  image: string;
  imageAlt: string;
  faqs: Faq[];
};

export const deliveryPages: DeliveryPage[] = [
  {
    slug: "grocery-delivery",
    dept: "groceries",
    name: "Grocery delivery",
    title: "Grocery Delivery in Cabo San Lucas & San José del Cabo",
    description:
      "Grocery delivery in Los Cabos: fresh produce, meat, dairy, snacks and drinks delivered to your villa, condo or hotel in Cabo San Lucas and San José del Cabo. Order online.",
    h1: "Grocery delivery in Cabo,",
    h1Accent: "to your villa.",
    intro:
      "Fresh produce, butcher's cuts, dairy, bread, snacks and drinks from our Cabo market, delivered to your villa, condo, hotel or yacht. Order online in English and pay in USD.",
    items: ["Fresh fruit & vegetables", "Steaks, chicken & seafood", "Eggs, milk & cheese", "Coffee, bread & breakfast", "Snacks, chips & dips", "Water, soda & juices"],
    image: "/photos/departments/groceries.webp",
    imageAlt: "Groceries delivered in Los Cabos",
    faqs: [
      { q: "Do you deliver groceries to Cabo San Lucas and San José del Cabo?", a: "Yes. We deliver to Cabo San Lucas, San José del Cabo, the Tourist Corridor and nearby areas, to villas, condos, hotels and yachts." },
      { q: "Can I order groceries before I arrive in Cabo?", a: "Yes. Choose your arrival day and a delivery window at checkout. Our villa stocking service can also have the fridge ready when you walk in." },
      { q: "What if an item is out of stock?", a: "We message you the closest substitute on WhatsApp before buying, so there are no surprise swaps." },
    ],
  },
  {
    slug: "alcohol-delivery",
    dept: "liquor",
    name: "Alcohol delivery",
    title: "Alcohol Delivery in Cabo | Tequila, Beer & Wine to Your Villa",
    description:
      "Alcohol delivery in Cabo San Lucas and San José del Cabo: tequila, mezcal, beer, wine and champagne delivered cold to your villa, hotel or yacht. Adults 18+ with ID.",
    h1: "Alcohol delivery in Cabo,",
    h1Accent: "delivered cold.",
    intro:
      "Tequila, mezcal, beer, wine, champagne and mixers delivered to your villa, condo, hotel or yacht in Los Cabos. Add ice and limes and you're set for sunset.",
    items: ["Tequila & mezcal", "Cold beer & seltzers", "Red, white & rosé wine", "Champagne & sparkling", "Vodka, rum & whisky", "Ice, limes & mixers"],
    image: "/photos/departments/liquor.webp",
    imageAlt: "Tequila and spirits delivered in Cabo",
    faqs: [
      { q: "Can you deliver alcohol in Cabo?", a: "Yes, to adults 18 and over. The person receiving the order must show a valid ID at delivery." },
      { q: "Is the beer delivered cold?", a: "Beer and other chilled drinks travel cold. Add bags of ice to your order for the cooler." },
      { q: "Can you deliver alcohol to a yacht or the beach?", a: "We deliver to villas, condos, hotels and yachts at the marina. Send us the meeting point on WhatsApp and we'll confirm." },
    ],
  },
  {
    slug: "pharmacy-delivery",
    dept: "pharmacy",
    name: "Pharmacy delivery",
    title: "Pharmacy Delivery in Cabo | Medicine & Sunscreen to Your Villa",
    description:
      "Pharmacy delivery in Cabo San Lucas and San José del Cabo: OTC medicine, sunscreen, after-sun, baby and personal care delivered to your villa or hotel. Doctor visits on request.",
    h1: "Pharmacy delivery in Cabo,",
    h1Accent: "to your door.",
    intro:
      "Over-the-counter medicine, sunscreen, after-sun, electrolytes, baby care and toiletries delivered to your villa or hotel in Los Cabos. Need a doctor or an IV? We send one to you.",
    items: ["Pain & fever relief", "Stomach & travel remedies", "Sunscreen & after-sun", "Electrolytes & hydration", "Baby & personal care", "First-aid supplies"],
    image: "/photos/departments/pharmacy.webp",
    imageAlt: "Pharmacy products delivered in Los Cabos",
    faqs: [
      { q: "Can you deliver medicine to my hotel in Cabo?", a: "Yes. We deliver OTC medicine and personal care to villas, condos and hotels in Cabo San Lucas, San José del Cabo and the Corridor." },
      { q: "Can you bring prescription medicine?", a: "Send us the name of the medicine or a photo of your prescription on WhatsApp and we'll confirm availability. Some medicines need a valid prescription, and our doctors can evaluate you." },
      { q: "Is this an emergency service?", a: "No. For chest pain, trouble breathing, severe bleeding or any life-threatening situation, call 911." },
    ],
  },
  {
    slug: "flower-cake-delivery",
    dept: "celebrations",
    name: "Flowers & cake delivery",
    title: "Flower & Cake Delivery in Cabo | Birthday & Celebration Delivery",
    description:
      "Flower, cake and balloon delivery in Cabo San Lucas and San José del Cabo. Birthday, anniversary and proposal surprises delivered to your villa, hotel or yacht.",
    h1: "Flowers, cakes & balloons,",
    h1Accent: "delivered in Cabo.",
    intro:
      "Birthday cakes, bouquets, balloons and party supplies delivered to your villa, hotel or yacht in Los Cabos. Planning a surprise? Tell us on WhatsApp and we'll time it.",
    items: ["Bouquets & roses", "Birthday cakes", "Balloons & decorations", "Party supplies", "Anniversary surprises", "Proposal setups"],
    image: "/photos/departments/celebrations.webp",
    imageAlt: "Flowers and balloons for a celebration in Cabo",
    faqs: [
      { q: "Can you deliver flowers to a hotel in Cabo?", a: "Yes. We deliver to villas, hotels and yachts. For hotels, we coordinate with the front desk or concierge." },
      { q: "Can you deliver a birthday cake on a specific day?", a: "Yes. Choose the date and delivery window at checkout, up to 90 days ahead." },
      { q: "Can you set up a surprise?", a: "Message us on WhatsApp with the plan and we'll confirm what's possible and the timing." },
    ],
  },
  {
    slug: "villa-experiences",
    dept: "experiences",
    name: "Proposals & experiences",
    title: "Proposals & Private Experiences in Cabo | Beach, Villa & Ranch",
    description:
      "Proposal packages at your villa, on the beach or at a ranch, private beach horse photoshoots, anniversary dinners and ranch celebrations in Los Cabos, with our sister brand Cabo Surprise.",
    h1: "Proposals & private experiences",
    h1Accent: "in Los Cabos.",
    intro:
      "Villa, beach and ranch proposals, private beach horse photoshoots, anniversary dinners and ranch events, planned with our sister brand Cabo Surprise and booked on WhatsApp.",
    items: ["Villa proposals", "Beach proposals at sunset", "Ranch proposals with mariachi", "Beach horse photoshoots", "Anniversary dinners", "Ranch parties & weddings"],
    image: "/photos/departments/experiences.webp",
    imageAlt: "Experience at a villa in Los Cabos",
    faqs: [
      { q: "How far ahead should I book?", a: "As early as you can, especially for weekends and holidays. Message us on WhatsApp to check availability." },
      { q: "Who runs these experiences?", a: "They are planned and run with Cabo Surprise, our sister brand in Los Cabos. We confirm the details, location and price before you book." },
    ],
  },
  {
    slug: "villa-essentials-delivery",
    dept: "home",
    name: "Ice & villa essentials",
    title: "Ice Delivery & Villa Essentials in Cabo | Beach Gear to Your Door",
    description:
      "Ice delivery and villa essentials in Cabo San Lucas and San José del Cabo: bags of ice, paper goods, cleaning, beach gear, coolers and batteries delivered to your villa.",
    h1: "Ice, beach gear & essentials,",
    h1Accent: "delivered.",
    intro:
      "Bags of ice, paper goods, cleaning supplies, coolers, beach gear and batteries delivered to your villa, condo or yacht in Los Cabos.",
    items: ["Bags of ice", "Paper goods", "Cleaning supplies", "Coolers & beach gear", "Kitchen basics", "Batteries & chargers"],
    image: "/photos/departments/home.webp",
    imageAlt: "Villa essentials delivered in Los Cabos",
    faqs: [
      { q: "Do you deliver ice in Cabo?", a: "Yes. Add bags of ice to any order and we deliver them with your drinks and groceries." },
      { q: "Can I get beach gear delivered?", a: "Yes. Coolers, beach toys and sun care are delivered to your villa or hotel." },
    ],
  },
  {
    slug: "hotel-delivery",
    dept: "groceries",
    name: "Hotel delivery",
    title: "Hotel Delivery in Cabo | Snacks, Drinks & Pharmacy to Your Resort",
    description:
      "Delivery to your hotel or resort in Cabo San Lucas, San José del Cabo and the Tourist Corridor: snacks, drinks, alcohol, sunscreen and pharmacy items. Order online, pay in USD.",
    h1: "Hotel delivery in Cabo,",
    h1Accent: "to your resort.",
    intro:
      "Snacks, water, beer, wine, tequila, sunscreen and pharmacy items delivered to your hotel or resort in Los Cabos. Order online in English and pay in USD, or send us your list on WhatsApp.",
    items: ["Water, soda & electrolytes", "Snacks & breakfast", "Beer, wine & tequila", "Sunscreen & after-sun", "Medicine & first aid", "Flowers & birthday cakes"],
    image: "/photos/departments/groceries.webp",
    imageAlt: "Snacks and drinks delivered to a hotel in Los Cabos",
    faqs: [
      { q: "Do you deliver to hotels and resorts in Cabo?", a: `Yes. We deliver to hotels and resorts in ${store.zones.join(", ")}.` },
      { q: "How does delivery to a hotel work?", a: "Each hotel has its own rules for outside deliveries, so we coordinate with the front desk or concierge. Add your hotel name and room number at checkout." },
      { q: "How long does it take?", a: `Usually ${store.deliveryTime}, ${store.hours}. You can also schedule a delivery window up to ${store.maxDaysAhead} days ahead, for example for your arrival day.` },
      { q: "Can I order alcohol to my hotel?", a: `Yes, for adults ${store.alcoholMinAge} and over. The person receiving the order must show a valid ID.` },
    ],
  },
];

export const deliveryPageBySlug = Object.fromEntries(deliveryPages.map((p) => [p.slug, p])) as Record<string, DeliveryPage>;

/** Landing page for a shop department, if there is one. */
export const deliveryPageForDept = (dept: DepartmentSlug) => deliveryPages.find((p) => p.dept === dept);

/** Concierge services with their own pages, used by the hub and the home page. */
export const conciergePages = [
  { href: "/restaurants", name: "Restaurant delivery", text: "Dinner from top restaurants in Cabo San Lucas and San José del Cabo, picked up by our team." },
  { href: "/villa-stocking", name: "Villa stocking", text: "Groceries and drinks waiting in the fridge when you arrive." },
  { href: "/medical", name: "Doctor, IV & pharmacy", text: "A doctor or nurse at your villa, IV therapy and prescription delivery." },
  { href: "/engagement-rings", name: "Engagement rings", text: "A custom ring delivered in Cabo, in time for the proposal." },
];

/** General "delivery in Cabo" questions, used on the home page and the /delivery hub. */
export const generalFaqs: Faq[] = [
  { q: "What can I get delivered in Cabo?", a: "Groceries, alcohol, pharmacy items, flowers and cakes, ice and villa essentials from our store, plus restaurant delivery, villa stocking, in-villa experiences and doctor visits. If it's in Cabo and not listed, message us on WhatsApp." },
  { q: "Which areas do you deliver to?", a: `${store.zones.join(", ")}: villas, condos, hotels, resorts and yachts.` },
  { q: "How much is delivery in Cabo?", a: `Store orders have a ${usd(store.deliveryFeeCents)} delivery fee, and delivery is free on orders over ${usd(store.freeDeliveryFromCents)}. Restaurant and concierge delivery is quoted before you order.` },
  { q: "How fast is delivery?", a: `Usually ${store.deliveryTime}, ${store.hours}. You can also schedule a delivery window up to ${store.maxDaysAhead} days ahead.` },
  { q: "How do I pay?", a: "By card through our secure checkout, or on delivery. Prices are in USD." },
];
