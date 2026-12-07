import type { Metadata } from "next";
import { hubPath, languageAlternates } from "@/lib/delivery-i18n";
import { DeliveryHubView } from "@/components/delivery/DeliveryHubView";

const TITLE = "Servicio a domicilio en Cabo San Lucas y San José del Cabo | Súper, alcohol, farmacia y más";
const DESCRIPTION =
  "Servicio a domicilio en Los Cabos: súper, alcohol, farmacia, flores y pasteles, comida de restaurantes, surtido de villa y experiencias, hasta tu villa, hotel o yate en Cabo San Lucas y San José del Cabo.";

export const metadata: Metadata = {
  title: { absolute: `${TITLE} | Cabo On Demand` },
  description: DESCRIPTION,
  alternates: languageAlternates(hubPath("en"), hubPath("es"), "es"),
  openGraph: { title: TITLE, description: DESCRIPTION, url: hubPath("es"), locale: "es_MX" },
};

export default function DeliveryHubEs() {
  return <DeliveryHubView locale="es" />;
}
