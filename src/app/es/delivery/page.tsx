import type { Metadata } from "next";
import { hubPath, languageAlternates } from "@/lib/delivery-i18n";
import { DeliveryHubView } from "@/components/delivery/DeliveryHubView";

const TITLE = "Servicio a domicilio en Cabo San Lucas y San José del Cabo";
const DESCRIPTION =
  "Súper, alcohol, farmacia, flores, pasteles, comida de restaurantes y surtido de villa hasta tu villa, hotel o yate en Cabo San Lucas y San José del Cabo.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: languageAlternates(hubPath("en"), hubPath("es"), "es"),
  openGraph: { title: TITLE, description: DESCRIPTION, url: hubPath("es"), locale: "es_MX", images: [{ url: "/photos/og.jpg", width: 1200, height: 630, alt: "Cabo On Demand delivery in Los Cabos" }] },
};

export default function DeliveryHubEs() {
  return <DeliveryHubView locale="es" />;
}
