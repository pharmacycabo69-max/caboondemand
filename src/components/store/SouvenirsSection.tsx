import { getProductById, type Product } from "@/lib/catalog";
import { ProductCard } from "./ProductCard";

// Curated "take Cabo home" picks, by product id. Missing or out-of-stock ids are skipped,
// so the section keeps working when the synced catalog changes.
const collections: { title: string; text: string; emoji: string; ids: number[] }[] = [
  {
    title: "Beach-ready",
    text: "Sunglasses and a cup for the boat, the beach and the flight home.",
    emoji: "🕶️",
    ids: [900001, 5202, 5200, 4155],
  },
  {
    title: "Coffee from Baja",
    text: "Locally roasted beans from Cabo and Baja California Sur.",
    emoji: "☕",
    ids: [4341, 4343, 5624, 5627],
  },
  {
    title: "Mexican sweets",
    text: "Glorias, mazapán, cajeta and chamoy: the candy aisle locals grew up with.",
    emoji: "🍬",
    ids: [12501, 12499, 11979, 16735],
  },
  {
    title: "Agave to take home",
    text: "Tequila and mezcal sized for the suitcase, and gift-ready bottles.",
    emoji: "🌵",
    ids: [3985, 18738, 18742, 4032],
  },
];

export function SouvenirsSection() {
  const groups = collections
    .map((c) => ({ ...c, products: c.ids.map(getProductById).filter((p): p is Product => !!p && p.inStock && !!p.image) }))
    .filter((c) => c.products.length > 0);
  if (!groups.length) return null;

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 md:py-14">
      <div className="relative overflow-hidden rounded-[2rem] bg-brand-navy px-6 py-10 text-white md:px-12 md:py-14">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-coral/80 blur-0" aria-hidden />
        <div className="pointer-events-none absolute -bottom-24 left-0 right-0 h-40 rounded-[50%] bg-brand-green/60" aria-hidden />
        <div className="relative max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sand/80">Souvenirs</p>
          <h2 className="mt-2 font-display text-3xl font-semibold leading-tight md:text-5xl">Take a little Cabo home.</h2>
          <p className="mt-3 text-white/80">Gifts and keepsakes from Baja, delivered to your villa before you fly out. No mall trip needed.</p>
        </div>
        <nav aria-label="Souvenir collections" className="relative mt-6 flex flex-wrap gap-2">
          {groups.map((g) => (
            <a key={g.title} href={`#souvenirs-${g.title.toLowerCase().replace(/\W+/g, "-")}`} className="rounded-full bg-white/10 px-4 py-2 text-sm font-medium ring-1 ring-white/20 backdrop-blur transition hover:bg-white/20">
              <span aria-hidden>{g.emoji}</span> {g.title}
            </a>
          ))}
        </nav>
      </div>

      <div className="mt-8 space-y-10">
        {groups.map((g) => (
          <div key={g.title} id={`souvenirs-${g.title.toLowerCase().replace(/\W+/g, "-")}`} className="scroll-mt-40">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sand text-xl" aria-hidden>{g.emoji}</span>
              <div>
                <h3 className="font-display text-xl font-semibold text-brand-navy md:text-2xl">{g.title}</h3>
                <p className="text-sm text-slate-500">{g.text}</p>
              </div>
            </div>
            <div className="no-scrollbar mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1 md:grid md:grid-cols-4 md:gap-5 md:overflow-visible">
              {g.products.map((p) => (
                <div key={p.id} className="w-[44%] shrink-0 snap-start sm:w-[30%] md:w-auto">
                  <ProductCard product={p} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
