// Language versions of the delivery hub and landing pages: English at /delivery, Spanish at
// /es/delivery. Each page links to its twin with hreflang (en, es, x-default = English), and the
// header's language switch uses the same map. Safe to import from client components.
import { conciergePages, deliveryPages, generalFaqs, type DeliveryPage, type Faq } from "@/config/delivery-pages";
import { conciergeCopyEs, esCopy, generalFaqsEs, storeEs } from "@/config/delivery-pages-es";
import { store } from "@/config/store";

export type Locale = "en" | "es";

export type LocalizedPage = DeliveryPage & { locale: Locale; path: string; enPath: string; esPath: string };

export const hubPath = (locale: Locale) => (locale === "es" ? "/es/delivery" : "/delivery");

export function localizedPage(page: DeliveryPage, locale: Locale): LocalizedPage {
  const es = esCopy[page.slug];
  const enPath = `/delivery/${page.slug}`;
  const esPath = `/es/delivery/${es.slug}`;
  const copy = locale === "es" ? { ...page, ...es } : page;
  return { ...copy, locale, path: locale === "es" ? esPath : enPath, enPath, esPath };
}

export const pagesFor = (locale: Locale) => deliveryPages.map((p) => localizedPage(p, locale));

export const pageBySlug = (slug: string, locale: Locale) => pagesFor(locale).find((p) => p.slug === slug);

export const conciergeFor = (locale: Locale) =>
  conciergePages.map((p) => (locale === "es" ? { ...p, ...conciergeCopyEs[p.href] } : p));

export const faqsFor = (locale: Locale): Faq[] => (locale === "es" ? generalFaqsEs : generalFaqs);

export const storeFor = (locale: Locale) =>
  locale === "es" ? storeEs : { deliveryTime: store.deliveryTime, hours: store.hours, zones: [...store.zones] };

/** Metadata alternates for a page that exists in both languages. */
export function languageAlternates(enPath: string, esPath: string, locale: Locale) {
  return {
    canonical: locale === "es" ? esPath : enPath,
    languages: { en: enPath, es: esPath, "x-default": enPath },
  };
}

/** English path ↔ Spanish path, for every page that has both. */
export const languageTwins: Record<string, { en: string; es: string }> = Object.fromEntries(
  [
    { en: hubPath("en"), es: hubPath("es") },
    ...pagesFor("en").map((p) => ({ en: p.enPath, es: p.esPath })),
  ].flatMap((pair) => [
    [pair.en, pair],
    [pair.es, pair],
  ]),
);

/** UI strings for the delivery views. */
export const ui = {
  en: {
    home: "Home",
    hub: "Delivery in Cabo",
    shopNow: "Shop now",
    sendList: "Send us your list",
    orderWhatsapp: "Order on WhatsApp",
    allServices: "All delivery services",
    usually: (t: string) => `Usually ${t}`,
    allCabo: "All of Los Cabos",
    freeOver: (x: string) => `Free delivery over ${x}`,
    feeSmall: (x: string) => `${x} delivery on smaller orders`,
    bilingual: "English & Spanish",
    concierge: "Your concierge on WhatsApp",
    whatWeDeliver: "What we deliver",
    inCabo: (name: string) => `${name} in Cabo San Lucas & San José del Cabo`,
    serviceName: (name: string) => `${name} in Cabo San Lucas and San José del Cabo`,
    popular: "Popular right now",
    seeAll: "See all",
    orderOnline: "Order online",
    questions: "Questions",
    more: "More delivery in Cabo",
    listMessage: (name: string) => `Hi, I'd like ${name.toLowerCase()} in Cabo. Here is my list:`,
    // Hub
    hubEyebrow: "Delivery service · Los Cabos",
    hubH1: "Delivery in Cabo,",
    hubH1Accent: "all in one place.",
    hubIntro: (t: string) =>
      `Groceries, alcohol, pharmacy, flowers and cakes, dinner from top restaurants, a stocked fridge on arrival and experiences at your villa. One team delivers it all across Cabo San Lucas, San José del Cabo and the Corridor, usually in ${t}.`,
    shopStore: "Shop the store",
    askWhatsapp: "Ask on WhatsApp",
    hubMessage: "Hi, I need something delivered in Cabo",
    storeEyebrow: "Order online",
    storeDelivery: "Store delivery",
    cardName: (name: string) => `${name} in Cabo`,
    learnMore: "Learn more",
    conciergeEyebrow: "Concierge",
    conciergeTitle: "Restaurants, villa stocking & more",
    whereTitle: "Where we deliver in Los Cabos",
    whereText: (zones: string, hours: string) => `Villas, condos, hotels, resorts and yachts in ${zones}. ${hours}.`,
    faqTitle: "Delivery in Cabo: questions",
    itemListName: "Delivery services in Los Cabos",
  },
  es: {
    home: "Inicio",
    hub: "Servicio a domicilio en Cabo",
    shopNow: "Comprar ahora",
    sendList: "Mándanos tu lista",
    orderWhatsapp: "Pedir por WhatsApp",
    allServices: "Todos los servicios a domicilio",
    usually: (t: string) => `Normalmente en ${t}`,
    allCabo: "Todo Los Cabos",
    freeOver: (x: string) => `Envío gratis desde ${x}`,
    feeSmall: (x: string) => `Envío de ${x} en pedidos menores`,
    bilingual: "Español e inglés",
    concierge: "Tu concierge por WhatsApp",
    whatWeDeliver: "Lo que entregamos",
    inCabo: (name: string) => `${name} en Cabo San Lucas y San José del Cabo`,
    serviceName: (name: string) => `${name} en Cabo San Lucas y San José del Cabo`,
    popular: "Lo más pedido",
    seeAll: "Ver todo",
    orderOnline: "Pide en línea",
    questions: "Preguntas frecuentes",
    more: "Más servicios a domicilio en Cabo",
    listMessage: (name: string) => `Hola, quiero ${name.toLowerCase()} en Cabo. Esta es mi lista:`,
    hubEyebrow: "Servicio a domicilio · Los Cabos",
    hubH1: "Servicio a domicilio en Cabo,",
    hubH1Accent: "todo en un solo lugar.",
    hubIntro: (t: string) =>
      `Súper, alcohol, farmacia, flores y pasteles, comida de los mejores restaurantes, el refri lleno al llegar y experiencias en tu villa. Un solo equipo lo entrega en Cabo San Lucas, San José del Cabo y el Corredor, normalmente en ${t}.`,
    shopStore: "Ver la tienda",
    askWhatsapp: "Escríbenos por WhatsApp",
    hubMessage: "Hola, necesito un servicio a domicilio en Cabo",
    storeEyebrow: "Pide en línea",
    storeDelivery: "Entregas de la tienda",
    cardName: (name: string) => `${name} en Cabo`,
    learnMore: "Ver más",
    conciergeEyebrow: "Concierge",
    conciergeTitle: "Restaurantes, surtido de villa y más",
    whereTitle: "Dónde entregamos en Los Cabos",
    whereText: (zones: string, hours: string) => `Villas, condominios, hoteles, resorts y yates en ${zones}. Horario: ${hours}.`,
    faqTitle: "Servicio a domicilio en Cabo: preguntas frecuentes",
    itemListName: "Servicios a domicilio en Los Cabos",
  },
} satisfies Record<Locale, Record<string, unknown>>;
