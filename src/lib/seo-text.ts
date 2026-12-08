// Title and description lengths for search results. Google cuts titles at about 60–65
// characters and descriptions at about 155–160, so long ones lose their ending (often the
// brand or the place). These helpers keep the most useful part and stay framework-free so
// they can be tested with node.

export const BRAND = "Cabo On Demand";
export const MAX_TITLE = 65;
export const MAX_DESCRIPTION = 160;

/**
 * The first candidate that fits, with the brand appended when there is room.
 * Returns a value for Next's `title` metadata: a plain string gets the layout's
 * "| Cabo On Demand" template, `{ absolute }` does not.
 */
export function pageTitle(...candidates: string[]): string | { absolute: string } {
  const list = candidates.filter(Boolean);
  for (const t of list) if (`${t} | ${BRAND}`.length <= MAX_TITLE) return t;
  for (const t of list) if (t.length <= MAX_TITLE) return { absolute: t };
  // Nothing fits: cut the shortest candidate at a separator or word boundary.
  const shortest = [...list].sort((a, b) => a.length - b.length)[0] ?? BRAND;
  return { absolute: cut(shortest.split(" | ")[0], MAX_TITLE) };
}

/** Title for a product page: "<name> delivery in Los Cabos", shortened as needed. */
export function productTitle(name: string, experience = false) {
  return experience
    ? pageTitle(`${name} in Los Cabos`, `${name} in Cabo`, name)
    : pageTitle(`${name} delivery in Los Cabos`, `${name} delivery in Cabo`, `${name} in Cabo`, name);
}

/** Description of at most 160 characters, cut at a sentence or word boundary. */
export function fitDescription(text: string, max = MAX_DESCRIPTION) {
  const s = text.replace(/\s+/g, " ").trim();
  if (s.length <= max) return s;
  // Prefer ending on a full sentence if that keeps most of the text.
  const sentenceEnd = s.lastIndexOf(". ", max - 1);
  if (sentenceEnd >= max * 0.6) return s.slice(0, sentenceEnd + 1);
  return cut(s, max);
}

function cut(s: string, max: number) {
  if (s.length <= max) return s;
  const slice = s.slice(0, max - 1);
  const space = slice.lastIndexOf(" ");
  return (space > max * 0.5 ? slice.slice(0, space) : slice).replace(/[\s,;:|&–-]+$/, "") + "…";
}
