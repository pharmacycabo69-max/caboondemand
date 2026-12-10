// Store settings for the Cabo On Demand delivery shop. Edit here.
export const store = {
  currency: "usd",
  // Multiplier applied to every catalog price, own products included (1.10 = +10%).
  // Prices of $100+ round to whole dollars.
  priceMarkup: 1.1,
  // Extra multipliers on top of priceMarkup for products in these categories (and
  // their subcategories). `exclude` skips products whose name matches.
  categoryMarkups: [
    // Tequila: "Tequila & Mezcal" without the mezcals.
    { roots: [150], factor: 1.2, exclude: /mezcal/i },
    // Wine: red, white, rosé and sparkling.
    { roots: [161, 404, 405], factor: 1.2 },
  ] as { roots: number[]; factor: number; exclude?: RegExp }[],
  // One-tap extras shown in the cart (ice, limes, guacamole, Corona 12-pack, chips, water).
  // Missing or out-of-stock ids are skipped.
  quickAdds: [5300, 3580, 5738, 3742, 6324, 4716],
  // Home "Butcher's cuts" shelf: Rib-Eye, New York, Filet Mignon, whole USDA Filet, Arrachera.
  butcherCuts: [5498, 5488, 5470, 5518, 5486],
  // Showcase per department, best-looking first: opens the home shelf and the top of each
  // listing (and its subcategories). Then come other products with photos, then the rest.
  featured: {
    liquor: [3986, 3795, 3992, 18024, 18880, 18410, 18587, 13068, 18784, 3781, 18589, 3924, 13164, 19295, 18174, 18559, 3821, 18390, 19341],
    celebrations: [20904, 5240, 20809, 10206, 11217, 10176, 5102, 20298, 20292, 20403, 10138, 5169, 20419, 20411, 11184, 5131, 5093, 20301],
    groceries: [3598, 5738, 3590, 5837, 17599, 5484, 5498, 5740, 3578, 5508, 4341, 5624, 3580, 12499, 4343, 5627, 11979],
    pharmacy: [70316, 17078, 16684, 5256, 13980],
    home: [900001, 5300, 4706, 4692],
  } as Partial<Record<DepartmentSlug, number[]>>,
  // "See all" for meat cuts: Meat & Seafood > Meats.
  meatCategory: 253,
  // Minimum order for villa delivery, in cents. Pending owner confirmation.
  minimumOrderCents: 7500,
  // Flat delivery fee in cents, waived from freeDeliveryFromCents. Same as the local market
  // ($35 villa delivery, free from $200). Override with the env vars.
  deliveryFeeCents: Number(process.env.NEXT_PUBLIC_DELIVERY_FEE_CENTS || 3500),
  freeDeliveryFromCents: Number(process.env.NEXT_PUBLIC_FREE_DELIVERY_FROM_CENTS || 20000),
  deliveryTime: "60–90 minutes",
  hours: "8:00 AM – 10:00 PM, 7 days a week",
  // Delivery windows (Cabo time, minutes since midnight) and how far ahead orders can be scheduled.
  openMinutes: 8 * 60,
  closeMinutes: 22 * 60,
  maxDaysAhead: 90,
  zones: ["Cabo San Lucas", "San José del Cabo", "Tourist Corridor", "Rolling Hills", "Todos Santos"] as readonly string[],
  // Legal drinking age in Mexico. Alcohol orders require ID at delivery.
  alcoholMinAge: 18,
  pageSize: 48,
};

export type DepartmentSlug = "groceries" | "liquor" | "pharmacy" | "celebrations" | "experiences" | "home";

export type Department = {
  slug: DepartmentSlug;
  name: string;
  tagline: string;
  emoji: string;
  image: string; // representative photo for department tiles (public/photos/departments, Unsplash License)
  // Source category ids (and all their descendants) that belong here.
  // "home" is the catch-all for anything not matched by another department.
  roots: number[];
};

// Source root categories that are food and drink. Anything else that no other department
// claims (towels, batteries, cookware, coolers…) goes to "home", never to groceries.
const FOOD_ROOTS = [79, 216, 152, 172, 185, 183, 214, 252, 195, 430, 292, 431, 429, 239, 410, 260, 417];

// Order matters: a product goes to the first department that matches.
export const departments: Department[] = [
  { slug: "experiences", name: "Experiences", tagline: "Proposals, photoshoots and private celebrations", emoji: "✨", image: "/photos/departments/experiences.webp", roots: [258] },
  { slug: "celebrations", name: "Celebrations", tagline: "Flowers, cakes, balloons and party supplies", emoji: "🎉", image: "/photos/departments/celebrations.webp", roots: [139, 419] },
  { slug: "liquor", name: "Wine & Spirits", tagline: "Tequila, wine, beer and champagne, delivered cold", emoji: "🍾", image: "/photos/departments/liquor.webp", roots: [130, 80] },
  { slug: "pharmacy", name: "Pharmacy & Care", tagline: "OTC medicine, sun care, baby and personal care", emoji: "💊", image: "/photos/departments/pharmacy.webp", roots: [275, 414, 181, 192] },
  { slug: "groceries", name: "Groceries", tagline: "Fresh produce, pantry, snacks and drinks", emoji: "🛒", image: "/photos/departments/groceries.webp", roots: FOOD_ROOTS },
  // 179 "Vacation Essentials" is also put on many food items, so it only counts here, after groceries.
  // 99 "Household & Cleaning" sits under "Groceries" in the source; the nearest listed ancestor wins.
  { slug: "home", name: "Villa Essentials", tagline: "Ice, paper goods, cleaning, kitchen, beach gear, batteries and pets", emoji: "🏖️", image: "/photos/departments/home.webp", roots: [99, 127, 179, 283, 407, 412, 418, 437] },
];

export const departmentBySlug = Object.fromEntries(departments.map((d) => [d.slug, d])) as Record<
  DepartmentSlug,
  Department
>;
