import type { Metadata } from "next";
import { hubPath, languageAlternates } from "@/lib/delivery-i18n";
import { DeliveryHubView } from "@/components/delivery/DeliveryHubView";

const TITLE = "Delivery in Cabo San Lucas & San José del Cabo";
const DESCRIPTION =
  "Groceries, alcohol, pharmacy, flowers, cakes, restaurant food and villa stocking delivered to villas, hotels and yachts in Cabo San Lucas and San José del Cabo.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: languageAlternates(hubPath("en"), hubPath("es"), "en"),
  openGraph: { title: TITLE, description: DESCRIPTION, url: hubPath("en"), locale: "en_US", images: [{ url: "/photos/og.jpg", width: 1200, height: 630, alt: "Cabo On Demand delivery in Los Cabos" }] },
};

export default function DeliveryHub() {
  return <DeliveryHubView locale="en" />;
}
