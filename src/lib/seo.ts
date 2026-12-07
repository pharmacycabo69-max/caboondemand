// Structured data (schema.org JSON-LD) shared by the home page and the delivery landing pages.
import { site } from "@/config/site";
import { store } from "@/config/store";
import { conciergePages, deliveryPages, type Faq } from "@/config/delivery-pages";

const pad = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

export const businessId = `${site.url}/#business`;

/** The business as a service-area delivery company covering Los Cabos. */
export function localBusiness() {
  return {
    "@type": "LocalBusiness",
    "@id": businessId,
    name: site.name,
    url: site.url,
    image: `${site.url}/photos/og.jpg`,
    logo: `${site.url}/apple-icon.png`,
    description:
      "Delivery service in Los Cabos: groceries, alcohol, pharmacy, flowers and cakes, restaurant delivery, villa stocking, in-villa experiences and doctor visits, delivered to villas, hotels and yachts.",
    telephone: site.phoneTel,
    priceRange: "$$",
    currenciesAccepted: "USD, MXN",
    paymentAccepted: "Credit card, Debit card, Cash",
    address: { "@type": "PostalAddress", addressLocality: "Cabo San Lucas", addressRegion: "Baja California Sur", addressCountry: "MX" },
    areaServed: store.zones.map((name) => ({ "@type": "Place", name: `${name}, Baja California Sur, Mexico` })),
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      opens: pad(store.openMinutes),
      closes: pad(store.closeMinutes),
    },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Delivery services in Los Cabos",
      itemListElement: [
        ...deliveryPages.map((p) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: `${p.name} in Cabo`, url: `${site.url}/delivery/${p.slug}` } })),
        ...conciergePages.map((p) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: p.name, url: `${site.url}${p.href}` } })),
      ],
    },
  };
}

export function website() {
  return {
    "@type": "WebSite",
    "@id": `${site.url}/#website`,
    name: site.name,
    url: site.url,
    publisher: { "@id": businessId },
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${site.url}/shop?q={search_term_string}` },
      "query-input": "required name=search_term_string",
    },
  };
}

export function faqPage(faqs: Faq[]) {
  return {
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

export function breadcrumbs(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: `${site.url}${it.path}` })),
  };
}

/** A delivery service offered by the business, for a landing page. */
export function service(name: string, description: string, path: string) {
  return {
    "@type": "Service",
    name,
    description,
    url: `${site.url}${path}`,
    serviceType: name,
    provider: { "@id": businessId },
    areaServed: store.zones.map((z) => ({ "@type": "Place", name: `${z}, Baja California Sur, Mexico` })),
  };
}

export function jsonLd(...graph: object[]) {
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph });
}
