// Restaurants we pick up from and deliver personally (concierge delivery, ordered on WhatsApp).
// Edit this list freely: add, remove or reorder. Keep descriptions factual (no ratings or
// claims we can't back), since these are independent businesses, not partners.

export type City = "Cabo San Lucas" | "San José del Cabo";

export type Restaurant = {
  name: string;
  city: City;
  area: string;
  cuisine: string;
  note: string;
};

export const restaurants: Restaurant[] = [
  // Cabo San Lucas
  { name: "Sunset Monalisa", city: "Cabo San Lucas", area: "Tourist Corridor", cuisine: "Mediterranean", note: "Hillside fine dining facing the Arch." },
  { name: "Taboo Cabo", city: "Cabo San Lucas", area: "Downtown", cuisine: "Mediterranean", note: "Mezze, grilled seafood and steaks." },
  { name: "Rosa Negra", city: "Cabo San Lucas", area: "Downtown", cuisine: "Latin American", note: "Wagyu, tuna tostadas and a famous guacamole." },
  { name: "Nick-San Cabo", city: "Cabo San Lucas", area: "Marina", cuisine: "Japanese", note: "Mexican-Japanese sushi and sashimi." },
  { name: "Lorenzillo's", city: "Cabo San Lucas", area: "Marina", cuisine: "Lobster & seafood", note: "Live lobster, prepared a dozen ways." },
  { name: "Edith's", city: "Cabo San Lucas", area: "Medano Beach", cuisine: "Mexican & seafood", note: "Classic Baja dishes and steaks." },
  { name: "Casamarte Oyster Bar & Grill", city: "Cabo San Lucas", area: "Downtown", cuisine: "Seafood & grill", note: "Oysters, raw bar and grill." },

  // San José del Cabo
  { name: "Carbón Cabrón", city: "San José del Cabo", area: "Art District", cuisine: "Grill", note: "Wood-fired steaks and Mexican grill." },
  { name: "Osteria 107", city: "San José del Cabo", area: "Downtown", cuisine: "Italian", note: "Handmade pasta and Italian classics." },
  { name: "Don Sanchez", city: "San José del Cabo", area: "Downtown", cuisine: "Contemporary Mexican", note: "Modern Mexican cooking and a deep wine list." },
  { name: "La Lupita Taco & Mezcal", city: "San José del Cabo", area: "Art District", cuisine: "Tacos & mezcal", note: "Creative tacos for a casual villa night." },
  { name: "Acre", city: "San José del Cabo", area: "Animas Bajas", cuisine: "Farm-to-table", note: "Garden-to-table plates and wood-fired dishes." },
  { name: "Flora's Field Kitchen", city: "San José del Cabo", area: "Animas Bajas", cuisine: "Farm-to-table", note: "Dishes from its own organic farm." },
  { name: "Nick-San Palmilla", city: "San José del Cabo", area: "Palmilla", cuisine: "Japanese", note: "Mexican-Japanese sushi and sashimi." },
];

export const cities: City[] = ["Cabo San Lucas", "San José del Cabo"];
