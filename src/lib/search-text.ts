// Search text handling, kept free of catalog data so it can be unit-tested.

export function normalize(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

// Guests type in Spanish too: map common words to the English catalog names.
export const SYNONYMS: Record<string, string[]> = {
  cerveza: ["beer"], hielo: ["ice"], agua: ["water"], vino: ["wine"], tinto: ["red"], espumoso: ["sparkling"],
  champana: ["champagne"], limon: ["lime", "lemon"], aguacate: ["avocado"], leche: ["milk"], huevo: ["egg"],
  pan: ["bread"], refresco: ["soda"], cafe: ["coffee"], papa: ["chips", "potato"], botana: ["snack", "chips"],
  fruta: ["fruit"], carne: ["meat", "beef"], pollo: ["chicken"], pescado: ["fish"], queso: ["cheese"],
  bloqueador: ["sunscreen"], protector: ["sunscreen"], panal: ["diaper"], flor: ["flower", "rose"],
  pastel: ["cake"], globo: ["balloon"], masaje: ["massage"], jugo: ["juice"], toalla: ["towel"],
  bistec: ["steak"], filete: ["filet", "fillet"], res: ["beef", "steak"], corte: ["steak", "filet"], arrachera: ["arrachera"],
  camaron: ["shrimp"], langosta: ["lobster"], totopo: ["tortilla chips", "nachos"], chela: ["beer"], ron: ["rum"], ginebra: ["gin"], medicina: ["medicine"], sunblock: ["sunscreen"], booze: ["liquor", "tequila", "vodka"],
  bano: ["bath", "toilet"], papel: ["paper", "tissue"], almendra: ["almond"], panuelo: ["tissue", "kleenex"], papita: ["chips"], cocacola: ["coca cola", "coke"],
  coke: ["coca cola"], condon: ["condom"], cruda: ["electrolyte", "suero", "pedialyte", "alka"], hangover: ["electrolyte", "suero", "pedialyte", "alka"],
  jabon: ["soap"], cepillo: ["toothbrush", "brush"], diente: ["toothpaste", "toothbrush", "dental"], desodorante: ["deodorant"], tomate: ["tomato"],
  jitomate: ["tomato"], cebolla: ["onion"], manzana: ["apple"], platano: ["banana"], naranja: ["orange"], fresa: ["strawberry"], mantequilla: ["butter"],
  yogur: ["yogurt"], arroz: ["rice"], azucar: ["sugar"], harina: ["flour"], aceite: ["oil"], galleta: ["cookie", "cracker"], dulce: ["candy", "sweet"],
  helado: ["ice cream"], carbon: ["charcoal"], vaso: ["cup", "glass"], plato: ["plate"], servilleta: ["napkin"], bolsa: ["bag"], pila: ["battery"],
  repelente: ["repellent"], insecto: ["insect", "repellent"], mosquito: ["repellent"], tocino: ["bacon"], jamon: ["ham"], salchicha: ["sausage"],
  camarones: ["shrimp"], atun: ["tuna"], salmon: ["salmon"], uva: ["grape"], sandia: ["watermelon"], pina: ["pineapple"], pepino: ["cucumber"],
  zanahoria: ["carrot"], lechuga: ["lettuce"], espinaca: ["spinach"], hongo: ["mushroom"], champinon: ["mushroom"], cacahuate: ["peanut"], nuez: ["nut", "walnut"],
  miel: ["honey"], avena: ["oat"], gaseosa: ["soda"], sal: ["salt"], energetica: ["energy"], bebe: ["baby"], toallita: ["wipe"],
  suero: ["electrolyte", "suero"], vitamina: ["vitamin"], aspirina: ["aspirin"], gripa: ["cold", "flu"], tos: ["cough"], dolor: ["pain", "ibuprofen", "paracetamol"],
  whisky: ["whiskey"], whiskey: ["whisky"], champagne: ["champana"], prosecco: ["sparkling"], seltzer: ["hard seltzer"], mixer: ["tonic", "soda"],
};

// Words that only join others ("papel de baño", "bottle of wine").
export const STOPWORDS = new Set(["de", "del", "la", "el", "los", "las", "para", "con", "y", "en", "un", "una", "the", "of", "a", "an", "and", "for", "with"]);

/** Singular forms: "limones" → "limon"/"limone", "beers" → "beer". */
export function stems(t: string): string[] {
  const out = [t];
  if (t.length > 3 && t.endsWith("s") && !t.endsWith("ss")) out.push(t.slice(0, -1));
  if (t.length > 4 && t.endsWith("es")) out.push(t.slice(0, -2));
  return out;
}

/** Each search word with its alternatives (singular form and synonyms). */
export function searchTerms(q: string): string[][] {
  return normalize(q)
    .replace(/ñ/g, "n")
    .split(/[^a-z0-9]+/)
    .filter((t) => t && !STOPWORDS.has(t))
    .map((t) => {
      const alts = new Set(stems(t));
      for (const a of [...alts]) for (const s of SYNONYMS[a] ?? []) alts.add(s);
      return [...alts];
    });
}

/** Edit distance, giving up (returns max + 1) once it exceeds max. */
export function editDistance(a: string, b: string, max: number): number {
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      rowMin = Math.min(rowMin, cur[j]);
    }
    if (rowMin > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}
