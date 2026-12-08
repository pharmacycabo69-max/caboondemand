// Health-related pages must not reach ad platforms (Google's personalized-ads policy on health,
// and the owner's rule: no medical data to advertising). Page views of these pages are sent to
// GA4 with a generic URL and title, never to Google Ads or Meta, and search terms are never put
// in a page URL that leaves the site.
//
// A page is sensitive when its URL is in the list below, or when the server rendered the
// SENSITIVE_ATTR marker on it (pharmacy product pages, pharmacy searches).

export const SENSITIVE_ATTR = "data-sensitive-page";

const SENSITIVE_PATHS = ["/medical", "/delivery/pharmacy-delivery", "/es/delivery/farmacia-a-domicilio"];
const SENSITIVE_DEPTS = ["pharmacy"];

export const GENERIC_HEALTH = { path: "/health", title: "Health & pharmacy" };

export function isSensitiveUrl(pathname: string, search: string) {
  if (SENSITIVE_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/"))) return true;
  const d = new URLSearchParams(search).get("d");
  return pathname === "/shop" && d !== null && SENSITIVE_DEPTS.includes(d);
}

export const isSensitiveDept = (dept: string | undefined) => dept !== undefined && SENSITIVE_DEPTS.includes(dept);

/** Page-view parameters that are safe to send: health pages are generic, search terms dropped. */
export function pageViewParams(input: { origin: string; pathname: string; search: string; title: string; marked: boolean }) {
  const sensitive = input.marked || isSensitiveUrl(input.pathname, input.search);
  if (sensitive) return { sensitive, page_location: input.origin + GENERIC_HEALTH.path, page_title: GENERIC_HEALTH.title };
  const params = new URLSearchParams(input.search);
  params.delete("q");
  const qs = params.toString();
  return { sensitive, page_location: input.origin + input.pathname + (qs ? "?" + qs : ""), page_title: input.title };
}
