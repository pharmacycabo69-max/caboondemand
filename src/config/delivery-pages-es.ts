// Spanish versions of the delivery landing pages and the /delivery hub, served under /es/.
// Written for people searching in Spanish in Los Cabos (residents, Mexican visitors, villa staff),
// not word-for-word translations. Same rule as the English copy: facts only, no claims we can't
// back. Times, fees and zones come from the store config, so both languages always match.
import { store } from "./store.ts";
import type { DeliveryPage, Faq } from "./delivery-pages.ts";

const usd = (cents: number) => "$" + cents / 100 + " USD";

type PageCopy = Omit<DeliveryPage, "dept" | "image">;

/** Spanish names for the delivery zones in store.zones. */
const zoneNames: Record<string, string> = { "Tourist Corridor": "Corredor Turístico" };

export const storeEs = {
  deliveryTime: store.deliveryTime.replace("minutes", "minutos"),
  hours: "de 8:00 a. m. a 10:00 p. m., los 7 días",
  zones: store.zones.map((z) => zoneNames[z] ?? z),
};

/** Spanish copy for each landing page, keyed by the English slug. */
export const esCopy: Record<string, PageCopy> = {
  "grocery-delivery": {
    slug: "supermercado-a-domicilio",
    name: "Súper a domicilio",
    title: "Supermercado a domicilio en Cabo San Lucas y San José del Cabo",
    description:
      "Súper a domicilio en Los Cabos: frutas y verduras, carnes, lácteos, botanas y bebidas hasta tu villa, condominio u hotel en Cabo San Lucas y San José del Cabo. Pide en línea.",
    h1: "Súper a domicilio en Cabo,",
    h1Accent: "hasta tu villa.",
    intro:
      "Frutas y verduras, cortes de carne, lácteos, pan, botanas y bebidas de nuestro mercado en Cabo, entregados en tu villa, condominio, hotel o yate. Pide en línea o mándanos tu lista por WhatsApp.",
    items: ["Frutas y verduras frescas", "Cortes, pollo y mariscos", "Huevo, leche y quesos", "Café, pan y desayuno", "Botanas, papas y dips", "Agua, refrescos y jugos"],
    imageAlt: "Súper a domicilio en Los Cabos",
    faqs: [
      { q: "¿Entregan súper en Cabo San Lucas y San José del Cabo?", a: "Sí. Entregamos en Cabo San Lucas, San José del Cabo, el Corredor Turístico y zonas cercanas, en villas, condominios, hoteles y yates." },
      { q: "¿Puedo hacer el pedido antes de llegar a Cabo?", a: "Sí. Elige el día de tu llegada y un horario de entrega al pagar. Con el servicio de surtido de villa también podemos dejarte el refri lleno antes de que llegues." },
      { q: "¿Qué pasa si un producto no está disponible?", a: "Te mandamos por WhatsApp la opción más parecida antes de comprarla, para que no haya cambios sorpresa." },
    ],
  },
  "alcohol-delivery": {
    slug: "alcohol-a-domicilio",
    name: "Alcohol a domicilio",
    title: "Alcohol a domicilio en Cabo | Tequila, cerveza y vino hasta tu villa",
    description:
      "Alcohol a domicilio en Cabo San Lucas y San José del Cabo: tequila, mezcal, cerveza, vino y champaña bien fríos hasta tu villa, hotel o yate. Solo mayores de 18 con identificación.",
    h1: "Alcohol a domicilio en Cabo,",
    h1Accent: "bien frío.",
    intro:
      "Tequila, mezcal, cerveza, vino, champaña y mezcladores hasta tu villa, condominio, hotel o yate en Los Cabos. Agrega hielo y limones y quedas listo para el atardecer.",
    items: ["Tequila y mezcal", "Cerveza fría y seltzers", "Vino tinto, blanco y rosado", "Champaña y espumosos", "Vodka, ron y whisky", "Hielo, limones y mezcladores"],
    imageAlt: "Tequila y destilados a domicilio en Cabo",
    faqs: [
      { q: "¿Entregan alcohol a domicilio en Cabo?", a: "Sí, solo a mayores de 18 años. Quien reciba el pedido debe mostrar una identificación oficial vigente." },
      { q: "¿La cerveza llega fría?", a: "La cerveza y las bebidas frías viajan en frío. Agrega bolsas de hielo a tu pedido para la hielera." },
      { q: "¿Pueden entregar en un yate o en la playa?", a: "Entregamos en villas, condominios, hoteles y yates en la marina. Mándanos el punto de encuentro por WhatsApp y te confirmamos." },
    ],
  },
  "pharmacy-delivery": {
    slug: "farmacia-a-domicilio",
    name: "Farmacia a domicilio",
    title: "Farmacia a domicilio en Cabo | Medicamentos y bloqueador hasta tu villa",
    description:
      "Farmacia a domicilio en Cabo San Lucas y San José del Cabo: medicamentos de venta libre, bloqueador solar, cuidado del bebé y cuidado personal hasta tu villa u hotel. Consulta médica a domicilio bajo pedido.",
    h1: "Farmacia a domicilio en Cabo,",
    h1Accent: "hasta tu puerta.",
    intro:
      "Medicamentos de venta libre, bloqueador y after-sun, electrolitos, artículos para bebé y de higiene personal hasta tu villa u hotel en Los Cabos. ¿Necesitas un médico o un suero? Te lo enviamos.",
    items: ["Dolor y fiebre", "Estómago y malestares de viaje", "Bloqueador y after-sun", "Electrolitos e hidratación", "Bebé y cuidado personal", "Botiquín de primeros auxilios"],
    imageAlt: "Productos de farmacia a domicilio en Los Cabos",
    faqs: [
      { q: "¿Pueden llevarme medicamentos al hotel en Cabo?", a: "Sí. Entregamos medicamentos de venta libre y artículos de cuidado personal en villas, condominios y hoteles de Cabo San Lucas, San José del Cabo y el Corredor." },
      { q: "¿Pueden llevar medicamentos con receta?", a: "Mándanos por WhatsApp el nombre del medicamento o una foto de tu receta y te confirmamos si está disponible. Algunos medicamentos requieren receta vigente, y nuestros médicos pueden valorarte." },
      { q: "¿Es un servicio de emergencias?", a: "No. Si tienes dolor en el pecho, dificultad para respirar, un sangrado fuerte o cualquier situación que ponga en riesgo la vida, llama al 911." },
    ],
  },
  "flower-cake-delivery": {
    slug: "flores-y-pasteles-a-domicilio",
    name: "Flores y pasteles a domicilio",
    title: "Flores y pasteles a domicilio en Cabo | Cumpleaños y celebraciones",
    description:
      "Flores, pasteles y globos a domicilio en Cabo San Lucas y San José del Cabo. Sorpresas de cumpleaños, aniversario y pedida de mano hasta tu villa, hotel o yate.",
    h1: "Flores, pasteles y globos",
    h1Accent: "a domicilio en Cabo.",
    intro:
      "Pasteles de cumpleaños, ramos, globos y artículos de fiesta hasta tu villa, hotel o yate en Los Cabos. ¿Preparas una sorpresa? Cuéntanos por WhatsApp y coordinamos la hora.",
    items: ["Ramos y rosas", "Pasteles de cumpleaños", "Globos y decoración", "Artículos de fiesta", "Sorpresas de aniversario", "Montajes para pedida de mano"],
    imageAlt: "Flores y globos para una celebración en Cabo",
    faqs: [
      { q: "¿Pueden entregar flores en un hotel de Cabo?", a: "Sí. Entregamos en villas, hoteles y yates. En hoteles coordinamos con la recepción o el concierge." },
      { q: "¿Pueden entregar un pastel en un día específico?", a: "Sí. Elige la fecha y el horario de entrega al pagar, con hasta 90 días de anticipación." },
      { q: "¿Pueden preparar una sorpresa?", a: "Escríbenos por WhatsApp con tu idea y te confirmamos qué es posible y a qué hora." },
    ],
  },
  "villa-experiences": {
    slug: "propuestas-y-experiencias",
    name: "Pedidas de mano y experiencias",
    title: "Pedidas de mano y experiencias privadas en Cabo | Playa, villa y rancho",
    description:
      "Paquetes de pedida de mano en tu villa, en la playa o en un rancho, sesiones de fotos a caballo en la playa, cenas de aniversario y celebraciones en rancho en Los Cabos, con nuestra marca hermana Cabo Surprise.",
    h1: "Pedidas de mano y experiencias privadas",
    h1Accent: "en Los Cabos.",
    intro:
      "Pedidas de mano en villa, playa o rancho, sesiones de fotos a caballo en la playa, cenas de aniversario y eventos en rancho, organizados con nuestra marca hermana Cabo Surprise y reservados por WhatsApp.",
    items: ["Pedida de mano en villa", "Pedida de mano en la playa al atardecer", "Pedida de mano en rancho con mariachi", "Fotos a caballo en la playa", "Cenas de aniversario", "Fiestas y bodas en rancho"],
    imageAlt: "Experiencia en una villa de Los Cabos",
    faqs: [
      { q: "¿Con cuánta anticipación debo reservar?", a: "Lo antes posible, sobre todo para fines de semana y días festivos. Escríbenos por WhatsApp para revisar disponibilidad." },
      { q: "¿Quién organiza estas experiencias?", a: "Se planean y realizan con Cabo Surprise, nuestra marca hermana en Los Cabos. Te confirmamos detalles, lugar y precio antes de reservar." },
    ],
  },
  "villa-essentials-delivery": {
    slug: "hielo-y-esenciales-a-domicilio",
    name: "Hielo y esenciales para la villa",
    title: "Hielo a domicilio y esenciales para tu villa en Cabo",
    description:
      "Hielo a domicilio y esenciales para tu villa en Cabo San Lucas y San José del Cabo: bolsas de hielo, desechables, limpieza, artículos de playa, hieleras y pilas.",
    h1: "Hielo, playa y esenciales,",
    h1Accent: "a domicilio.",
    intro:
      "Bolsas de hielo, desechables, artículos de limpieza, hieleras, cosas para la playa y pilas hasta tu villa, condominio o yate en Los Cabos.",
    items: ["Bolsas de hielo", "Desechables y papel", "Artículos de limpieza", "Hieleras y playa", "Básicos de cocina", "Pilas y cargadores"],
    imageAlt: "Esenciales para la villa a domicilio en Los Cabos",
    faqs: [
      { q: "¿Entregan hielo a domicilio en Cabo?", a: "Sí. Agrega bolsas de hielo a cualquier pedido y las llevamos junto con tus bebidas y tu súper." },
      { q: "¿Pueden llevarme artículos de playa?", a: "Sí. Hieleras, juguetes de playa y protección solar hasta tu villa u hotel." },
    ],
  },
  "hotel-delivery": {
    slug: "entrega-en-hoteles",
    name: "Entrega en tu hotel",
    title: "Entrega a domicilio en hoteles de Cabo | Botanas, bebidas y farmacia",
    description:
      "Te llevamos botanas, bebidas, alcohol, bloqueador y farmacia a tu hotel o resort en Cabo San Lucas, San José del Cabo y el Corredor Turístico. Pide en línea y paga en USD.",
    h1: "Entrega en tu hotel en Cabo,",
    h1Accent: "hasta tu resort.",
    intro:
      "Agua, botanas, cerveza, vino, tequila, bloqueador y productos de farmacia hasta tu hotel o resort en Los Cabos. Pide en línea o mándanos tu lista por WhatsApp.",
    items: ["Agua, refrescos y electrolitos", "Botanas y desayuno", "Cerveza, vino y tequila", "Bloqueador y after-sun", "Medicamentos y botiquín", "Flores y pasteles de cumpleaños"],
    imageAlt: "Botanas y bebidas entregadas en un hotel de Los Cabos",
    faqs: [
      { q: "¿Entregan en hoteles y resorts de Cabo?", a: `Sí. Entregamos en hoteles y resorts de ${storeEs.zones.join(", ")}.` },
      { q: "¿Cómo funciona la entrega en un hotel?", a: "Cada hotel tiene sus propias reglas para entregas externas, así que coordinamos con la recepción o el concierge. Escribe el nombre del hotel y tu número de habitación al pagar." },
      { q: "¿En cuánto tiempo llega?", a: `Normalmente en ${storeEs.deliveryTime}, ${storeEs.hours}. También puedes programar la entrega con hasta ${store.maxDaysAhead} días de anticipación, por ejemplo para el día que llegas.` },
      { q: "¿Puedo pedir alcohol a mi hotel?", a: `Sí, solo para mayores de ${store.alcoholMinAge} años. Quien reciba el pedido debe mostrar una identificación oficial vigente.` },
    ],
  },
};

/** Concierge pages (English-only for now), with Spanish labels for the Spanish hub. */
export const conciergeCopyEs: Record<string, { name: string; text: string }> = {
  "/restaurants": { name: "Comida de restaurantes", text: "La cena de los mejores restaurantes de Cabo San Lucas y San José del Cabo, recogida por nuestro equipo." },
  "/villa-stocking": { name: "Surtido de villa", text: "Súper y bebidas listos en el refri cuando llegues." },
  "/medical": { name: "Médico, sueros y farmacia", text: "Un médico o enfermera en tu villa, sueroterapia y entrega de medicamentos con receta." },
  "/engagement-rings": { name: "Anillos de compromiso", text: "Un anillo a tu medida entregado en Cabo, a tiempo para la pedida." },
};

export const generalFaqsEs: Faq[] = [
  { q: "¿Qué me pueden llevar a domicilio en Cabo?", a: "Súper, alcohol, farmacia, flores y pasteles, hielo y esenciales de nuestra tienda, además de comida de restaurantes, surtido de villa, experiencias y consultas médicas a domicilio. Si está en Cabo y no aparece aquí, escríbenos por WhatsApp." },
  { q: "¿A qué zonas entregan?", a: `${storeEs.zones.join(", ")}: villas, condominios, hoteles, resorts y yates.` },
  { q: "¿Cuánto cuesta el envío en Cabo?", a: `Los pedidos de la tienda tienen un envío de ${usd(store.deliveryFeeCents)}, y el envío es gratis en pedidos de más de ${usd(store.freeDeliveryFromCents)}. La comida de restaurantes y los servicios de concierge se cotizan antes de pedir.` },
  { q: "¿En cuánto tiempo entregan?", a: `Normalmente en ${storeEs.deliveryTime}, ${storeEs.hours}. También puedes programar la entrega con hasta ${store.maxDaysAhead} días de anticipación.` },
  { q: "¿Cómo pago?", a: "Con tarjeta en nuestro pago seguro o al recibir. Los precios están en dólares (USD)." },
];
