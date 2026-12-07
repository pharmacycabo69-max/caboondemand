import { getProductById, type Product } from "@/lib/catalog";
import { ProductCard } from "./ProductCard";

// Curated "take Cabo home" picks, by product id. Missing or out-of-stock ids are skipped,
// so the section keeps working when the synced catalog changes.
const collections: { title: string; text: string; ids: number[] }[] = [
  {
    title: "Beach-ready",
    text: "Sunglasses and a cup for the boat, the beach and the flight home.",
    ids: [900001, 5202, 5200, 4155],
  },
  {
    title: "Coffee from Baja",
    text: "Locally roasted beans from Cabo and Baja California Sur.",
    ids: [4341, 4343, 5624, 5627],
  },
  {
    title: "Mexican sweets",
    text: "Glorias, mazapán, cajeta and chamoy: the candy aisle locals grew up with.",
    ids: [12501, 12499, 11979, 16735],
  },
  {
    title: "Agave to take home",
    text: "Tequila and mezcal sized for the suitcase, and gift-ready bottles.",
    ids: [3985, 18738, 18742, 4032],
  },
];

export function SouvenirsSection() {
  const groups = collections
    .map((c) => ({ ...c, products: c.ids.map(getProductById).filter((p): p is Product => !!p && p.inStock && !!p.image) }))
    .filter((c) => c.products.length > 0);
  if (!groups.length) return null;

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 md:py-16">
      <div className="relative overflow-hidden rounded-3xl bg-brand-navy px-6 py-10 text-white md:px-12 md:py-14">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border border-gold/25" aria-hidden />
        <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full border border-gold/15" aria-hidden />
        <div className="relative max-w-xl">
          <p className="eyebrow !text-gold-light">Souvenirs</p>
          <h2 className="mt-3 font-display text-3xl font-medium leading-tight md:text-5xl">
            Take a little <span className="italic text-gold-light">Cabo</span> home.
          </h2>
          <p className="mt-3 text-white/70">Gifts and keepsakes from Baja, delivered to your villa before you fly out. No mall trip needed.</p>
        </div>
        <nav aria-label="Souvenir collections" className="relative mt-7 flex flex-wrap gap-2">
          {groups.map((g) => (
            <a key={g.title} href={`#souvenirs-${g.title.toLowerCase().replace(/W+/g, "-")}`} className="rounded-full px-4 py-2 text-sm font-medium text-white/90 ring-1 ring-gold/40 transition hover:bg-gold hover:text-white hover:ring-gold">
              {g.title}
            </a>
          ))}
        </nav>
      </div>

      <div className="mt-10 space-y-12">
        {groups.map((g, i) => (
          <div key={g.title} id={`souvenirs-${g.title.toLowerCase().replace(/W+/g, "-")}`} className="scroll-mt-40">
            <div className="flex items-baseline gap-4 border-b border-sand-dark pb-3">
              <span className="font-display text-sm italic text-gold">0{i + 1}</span>
              <div>
                <h3 className="font-display text-xl font-medium text-brand-navy md:text-2xl">{g.title}</h3>
                <p className="mt-0.5 text-sm text-slate-500">{g.text}</p>
              </div>
            </div>
            <div className="no-scrollbar mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1 md:grid md:grid-cols-4 md:gap-5 md:overflow-visible">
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
