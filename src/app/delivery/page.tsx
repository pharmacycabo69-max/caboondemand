import type { Metadata } from "next";
import { hubPath, languageAlternates } from "@/lib/delivery-i18n";
import { DeliveryHubView } from "@/components/delivery/DeliveryHubView";

const TITLE = "Delivery in Cabo San Lucas & San José del Cabo | Anything, to Your Villa";
const DESCRIPTION =
  "Delivery service in Los Cabos: groceries, alcohol, pharmacy, flowers and cakes, restaurant delivery, villa stocking and in-villa experiences, delivered to villas, hotels and yachts in Cabo San Lucas and San José del Cabo.";

export const metadata: Metadata = {
  title: { absolute: `${TITLE} | Cabo On Demand` },
  description: DESCRIPTION,
  alternates: languageAlternates(hubPath("en"), hubPath("es"), "en"),
  openGraph: { title: TITLE, description: DESCRIPTION, url: hubPath("en"), locale: "en_US" },
};

export default function DeliveryHub() {
  return <DeliveryHubView locale="en" />;
}
