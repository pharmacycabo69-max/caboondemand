// Products and services sold only by Cabo On Demand and its sister brand Cabo Surprise.
// They are added to the synced catalog (src/data/catalog.json is overwritten by
// `npm run sync:catalog`, this file is not).
// Ids start at 900000 so they never collide with catalog ids. Prices are in cents.
// Experiences are booked on WhatsApp; `bookingUrl` adds a "Pay deposit" button.

export type OwnProduct = {
  id: number;
  name: string;
  slug: string;
  price: number;
  regularPrice: number;
  image: string;
  description: string;
  inStock: boolean;
  categories?: number[]; // catalog or own category ids; none = Villa Essentials
  bookingUrl?: string;
};

// Experience subcategories in the synced catalog (children of 258 "Experiences").
const PROPOSALS = 334;
const PHOTOGRAPHY = 335;
// Own subcategory for Rancho McCoy / Cabo Surprise events.
export const RANCH_EVENTS = 900100;

export const ownCategories = [
  { id: RANCH_EVENTS, name: "Ranch & Private Events", slug: "ranch-private-events", parent: 258, count: 0 },
];

const cs = (path: string) => `https://www.cabosurprise.com${path}`;

export const ownProducts: OwnProduct[] = [
  {
    id: 900001,
    name: "Cabo Sunglasses",
    slug: "cabo-sunglasses",
    price: 3500,
    regularPrice: 3500,
    image: "/own/sunglasses.svg",
    description:
      "Unbranded UV-protection sunglasses for beach days, boat trips and sunsets in Cabo. Delivered to your villa, condo or resort with the rest of your order.",
    inStock: true,
  },

  // ---- Cabo Surprise: photo sessions ------------------------------------
  {
    id: 900101,
    name: "Private Beach Horse Photoshoot",
    slug: "private-beach-horse-photoshoot",
    price: 99900,
    regularPrice: 99900,
    image: cs("/photos/og-private-beach-horse-photoshoot.jpg"),
    description:
      "A private photo session on the beach in Los Cabos with two horses and a professional photographer. 1 hour with 30 photos ($999), 1.5 hours ($1,450) or 2 hours at sunset with 100 photos ($1,950).",
    inStock: true,
    categories: [PHOTOGRAPHY],
    bookingUrl: cs("/deposit/?item=private-beach-horse-photoshoot"),
  },

  // ---- Cabo Surprise: proposals ------------------------------------------
  {
    id: 900111,
    name: "Villa Proposal",
    slug: "villa-proposal-cabo",
    price: 119000,
    regularPrice: 119000,
    image: cs("/photos/proposal-villa.jpg"),
    description:
      "A private, intimate proposal set up at your villa before you arrive: flowers, candles and decor, with an optional hidden photographer to catch the moment.",
    inStock: true,
    categories: [PROPOSALS],
    bookingUrl: cs("/proposals/"),
  },
  {
    id: 900112,
    name: "Beach Proposal at Sunset",
    slug: "beach-proposal-sunset-cabo",
    price: 165000,
    regularPrice: 165000,
    image: cs("/photos/proposal-beach.jpg"),
    description:
      "Toes in the sand and golden light: a sunset proposal setup on the beach in Los Cabos, fully arranged and out of sight until the moment.",
    inStock: true,
    categories: [PROPOSALS],
    bookingUrl: cs("/proposals/"),
  },
  {
    id: 900113,
    name: "Ranch Proposal with Horses & Mariachi",
    slug: "ranch-proposal-horses-mariachi",
    price: 199000,
    regularPrice: 199000,
    image: cs("/photos/proposal-ranch.jpg"),
    description:
      "Our signature proposal at Rancho McCoy: horses, mariachi and a private sunset setting, all to yourselves.",
    inStock: true,
    categories: [PROPOSALS],
    bookingUrl: cs("/proposals/"),
  },

  // ---- Cabo Surprise: ranch & private events ------------------------------
  {
    id: 900121,
    name: "Private Anniversary Dinner & Celebrations",
    slug: "private-anniversary-dinner-cabo",
    price: 79000,
    regularPrice: 79000,
    image: cs("/photos/og-private-anniversary-dinner.jpg"),
    description:
      "A romantic three-course private dinner with chef, private area, floral decoration, candles and service. From $790 for two guests, up to 15 guests.",
    inStock: true,
    categories: [RANCH_EVENTS],
    bookingUrl: cs("/deposit/?item=private-anniversary-dinner"),
  },
  {
    id: 900122,
    name: "Exclusive Ranch Wedding Reception",
    slug: "ranch-wedding-reception-cabo",
    price: 650000,
    regularPrice: 650000,
    image: cs("/photos/og-ranch-wedding-reception.jpg"),
    description:
      "Exclusive use of Rancho McCoy in Cabo San Lucas for six hours, with furniture, decoration, dinner, DJ, lighting and service. Up to 180 guests.",
    inStock: true,
    categories: [RANCH_EVENTS],
    bookingUrl: cs("/deposit/?item=ranch-wedding-reception"),
  },
  {
    id: 900123,
    name: "Private Ranch Cabin Stay",
    slug: "private-ranch-cabin-stay",
    price: 42500,
    regularPrice: 42500,
    image: cs("/photos/og-ranch-cabin-stay.jpg"),
    description: "Two private cabins at Rancho McCoy for up to four guests, with access to the ranch. $425 per night.",
    inStock: true,
    categories: [RANCH_EVENTS],
    bookingUrl: cs("/deposit/?item=ranch-cabin-stay"),
  },
  {
    id: 900124,
    name: "Private Beach Horse Experience",
    slug: "private-beach-horse-experience",
    price: 160000,
    regularPrice: 160000,
    image: cs("/photos/og-private-beach-horse-experience.jpg"),
    description: "A private horseback experience on the beach for up to four riders, with four horses, a guide and full coordination.",
    inStock: true,
    categories: [RANCH_EVENTS],
    bookingUrl: cs("/deposit/?item=private-beach-horse-experience"),
  },
  {
    id: 900125,
    name: "Cabo Bachelorette Ranch Party",
    slug: "bachelorette-ranch-party-cabo",
    price: 149000,
    regularPrice: 149000,
    image: cs("/photos/og-bachelorette-ranch-party.jpg"),
    description:
      "A private ranch space with DJ, bartender and service staff. From $1,490 for up to 5 guests, up to 30 guests; add themed decor, drinks, horses and photography.",
    inStock: true,
    categories: [RANCH_EVENTS],
    bookingUrl: cs("/deposit/?item=bachelorette-ranch-party"),
  },
];
