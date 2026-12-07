// Restaurants we pick up from and deliver personally (concierge delivery, ordered on WhatsApp).
// Edit this list freely: add, remove or reorder. Keep descriptions factual (no ratings or
// claims we can't back), since these are independent businesses, not partners.
//
// photo: a generic cuisine photo from public/photos/restaurants (Unsplash License), not the
// restaurant's own food. menuUrl: the restaurant's own menu page when it has one, otherwise
// its OpenTable page (which shows the menu) or official site.

export type City = "Cabo San Lucas" | "San José del Cabo";

export type Restaurant = {
  name: string;
  city: City;
  area: string;
  cuisine: string;
  note: string;
  photo: string;
  menuUrl?: string;
};

const p = (name: string) => `/photos/restaurants/${name}.webp`;

export const restaurants: Restaurant[] = [
  // Cabo San Lucas
  { name: "Sunset Monalisa", city: "Cabo San Lucas", area: "Tourist Corridor", cuisine: "Mediterranean", note: "Hillside fine dining facing the Arch.", photo: p("mediterranean"), menuUrl: "https://sunsetmonalisa.com/" },
  { name: "Taboo Cabo", city: "Cabo San Lucas", area: "Medano Beach", cuisine: "Mediterranean", note: "Mezze, grilled seafood and steaks.", photo: p("mediterranean2"), menuUrl: "https://www.opentable.com/r/taboo-cabo-cabo-san-lucas" },
  { name: "Rosa Negra", city: "Cabo San Lucas", area: "Tourist Corridor", cuisine: "Latin American", note: "Wagyu, tuna tostadas and a famous guacamole.", photo: p("latin"), menuUrl: "https://www.opentable.com/single.aspx?rid=991201" },
  { name: "Nick-San Cabo", city: "Cabo San Lucas", area: "Marina", cuisine: "Japanese", note: "Mexican-Japanese sushi and sashimi.", photo: p("japanese"), menuUrl: "https://nicksan.com/menu-en/" },
  { name: "Lorenzillo's", city: "Cabo San Lucas", area: "Marina", cuisine: "Lobster & seafood", note: "Live lobster, prepared a dozen ways.", photo: p("lobster"), menuUrl: "https://www.opentable.com/restaurante-lorenzillos-los-cabos" },
  { name: "Edith's", city: "Cabo San Lucas", area: "Medano Beach", cuisine: "Mexican & seafood", note: "Classic Baja dishes and steaks.", photo: p("seafood"), menuUrl: "https://edithscabo.com/menu/" },

  // San José del Cabo
  { name: "Carbón Cabrón", city: "San José del Cabo", area: "Cerro Colorado", cuisine: "Grill", note: "Charcoal-grilled meats, seafood and vegetables to share.", photo: p("grill"), menuUrl: "https://www.opentable.com/r/carbon-cabron-san-jose-del-cabo" },
  { name: "Osteria 107", city: "San José del Cabo", area: "Downtown", cuisine: "Italian", note: "Handmade pasta and Italian classics.", photo: p("italian"), menuUrl: "https://www.opentable.com/r/osteria-107-san-jose-del-cabo" },
  { name: "Don Sanchez", city: "San José del Cabo", area: "Downtown", cuisine: "Contemporary Mexican", note: "Modern Mexican cooking and a deep wine list.", photo: p("mexican"), menuUrl: "https://www.opentable.com/r/don-sanchez-san-jose-del-cabo" },
  { name: "La Lupita Taco & Mezcal", city: "San José del Cabo", area: "Downtown", cuisine: "Tacos & mezcal", note: "Creative tacos for a casual villa night.", photo: p("tacos"), menuUrl: "https://www.opentable.com/r/la-lupita-tacos-and-mezcal-san-jose-del-cabo" },
  { name: "Acre", city: "San José del Cabo", area: "Animas Bajas", cuisine: "Farm-to-table", note: "Seasonal plates from its own on-site farm.", photo: p("farm"), menuUrl: "https://acreresort.com/restaurant/" },
  { name: "Flora's Field Kitchen", city: "San José del Cabo", area: "Animas Bajas", cuisine: "Farm-to-table", note: "Dishes from its own organic farm.", photo: p("farm2"), menuUrl: "https://www.flora-farms.com/floras-field-kitchen" },
  { name: "Nick-San Palmilla", city: "San José del Cabo", area: "Palmilla", cuisine: "Japanese", note: "Mexican-Japanese sushi and sashimi.", photo: p("japanese"), menuUrl: "https://nicksan.com/menu-en/" },
];

export const cities: City[] = ["Cabo San Lucas", "San José del Cabo"];
