// GA4 ecommerce events (and the Google Ads purchase conversion), sent through gtag.
// Everything is a no-op until NEXT_PUBLIC_GA4_ID (and optionally NEXT_PUBLIC_GOOGLE_ADS_ID /
// NEXT_PUBLIC_GOOGLE_ADS_CONVERSION_LABEL) are set in Vercel, so the owner only adds the IDs.
//
// Privacy: no names, phones, emails or addresses are ever sent. Pharmacy items are sent by
// category only (no product name), so nothing health-related reaches ad platforms.
import type { DepartmentSlug } from "@/config/store";
import { pageViewParams, SENSITIVE_ATTR } from "@/lib/sensitive";

export type AnalyticsItem = { id: number; name: string; price: number; qty?: number; department: DepartmentSlug };

const GA4 = process.env.NEXT_PUBLIC_GA4_ID;
const ADS = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID;
// Purchase conversion label. The older NEXT_PUBLIC_GOOGLE_ADS_CONVERSION_LABEL is the lead
// (WhatsApp / call) conversion and stays separate so clicks are never counted as sales.
const ADS_LABEL = process.env.NEXT_PUBLIC_GOOGLE_ADS_PURCHASE_LABEL;
const CURRENCY = "USD";

export const analyticsEnabled = Boolean(GA4 || ADS);

const SENSITIVE: DepartmentSlug[] = ["pharmacy"];

function toItem(i: AnalyticsItem, index?: number) {
  const sensitive = SENSITIVE.includes(i.department);
  return {
    item_id: sensitive ? `pharmacy-${i.id}` : String(i.id),
    item_name: sensitive ? "Pharmacy item" : i.name,
    item_category: i.department,
    price: i.price / 100,
    quantity: i.qty ?? 1,
    ...(index !== undefined ? { index } : {}),
  };
}

const value = (items: AnalyticsItem[]) => items.reduce((s, i) => s + (i.price * (i.qty ?? 1)) / 100, 0);

/** The current page as it may be reported: health pages generic, search terms dropped. */
export function currentPage() {
  return pageViewParams({
    origin: window.location.origin,
    pathname: window.location.pathname,
    search: window.location.search,
    title: document.title,
    marked: document.querySelector(`[${SENSITIVE_ATTR}]`) !== null,
  });
}

/**
 * Every event carries the safe page URL and title (gtag would otherwise attach the real ones).
 * On health pages events go to GA4 only, never to Google Ads.
 */
function send(event: string, params: Record<string, unknown>) {
  if (typeof window === "undefined" || !window.gtag) return;
  const page = currentPage();
  if (page.sensitive && !GA4) return;
  window.gtag("event", event, {
    page_location: page.page_location,
    page_title: page.page_title,
    ...(page.sensitive ? { send_to: GA4 } : {}),
    ...params,
  });
}

export const track = {
  viewItemList: (listName: string, items: AnalyticsItem[]) =>
    items.length && send("view_item_list", { item_list_name: listName, items: items.map(toItem) }),
  selectItem: (listName: string, item: AnalyticsItem, index: number) =>
    send("select_item", { item_list_name: listName, items: [toItem(item, index)] }),
  viewItem: (item: AnalyticsItem) => send("view_item", { currency: CURRENCY, value: item.price / 100, items: [toItem(item)] }),
  /** Health-related searches are reported as "[health]", never the words typed. */
  search: (term: string, sensitive = false) => term && send("search", { search_term: sensitive ? "[health]" : term.slice(0, 80) }),
  addToCart: (item: AnalyticsItem) => send("add_to_cart", { currency: CURRENCY, value: value([item]), items: [toItem(item)] }),
  removeFromCart: (item: AnalyticsItem) => send("remove_from_cart", { currency: CURRENCY, value: value([item]), items: [toItem(item)] }),
  viewCart: (items: AnalyticsItem[]) => items.length && send("view_cart", { currency: CURRENCY, value: value(items), items: items.map(toItem) }),
  beginCheckout: (items: AnalyticsItem[]) => send("begin_checkout", { currency: CURRENCY, value: value(items), items: items.map(toItem) }),
  /** The zone only (never the address). */
  addShippingInfo: (items: AnalyticsItem[], zone: string) =>
    send("add_shipping_info", { currency: CURRENCY, value: value(items), shipping_tier: zone, items: items.map(toItem) }),
  addPaymentInfo: (items: AnalyticsItem[]) => send("add_payment_info", { currency: CURRENCY, value: value(items), payment_type: "card", items: items.map(toItem) }),
  /**
   * Sent once per Stripe session id (deduplicated in localStorage), only for a paid session
   * verified on the server. Also fires the Google Ads purchase conversion with the same id.
   */
  purchase: (transactionId: string, totalCents: number, items: AnalyticsItem[], shippingCents = 0) => {
    const key = `cod_purchase_${transactionId}`;
    try {
      if (localStorage.getItem(key)) return;
      localStorage.setItem(key, "1");
    } catch {
      /* storage blocked: still send once for this page view */
    }
    send("purchase", { transaction_id: transactionId, currency: CURRENCY, value: totalCents / 100, shipping: shippingCents / 100, items: items.map(toItem) });
    if (ADS && ADS_LABEL) send("conversion", { send_to: `${ADS}/${ADS_LABEL}`, value: totalCents / 100, currency: CURRENCY, transaction_id: transactionId });
  },
  generateLead: (source: string) => send("generate_lead", { lead_source: source }),
  whatsappClick: (label: string) => send("whatsapp_click", { link_label: label }),
  phoneClick: (label: string) => send("phone_click", { link_label: label }),
  /** The Google Ads lead conversion: no page details on health pages. */
  leadConversion: () => {
    const label = process.env.NEXT_PUBLIC_GOOGLE_ADS_CONVERSION_LABEL;
    if (typeof window === "undefined" || !window.gtag || !ADS || !label) return;
    const page = currentPage();
    window.gtag("event", "conversion", {
      send_to: `${ADS}/${label}`,
      page_location: page.sensitive ? window.location.origin + "/" : page.page_location,
      page_title: page.sensitive ? "Cabo On Demand" : page.page_title,
    });
  },
};

export const ga4Id = GA4;
export const adsId = ADS;
