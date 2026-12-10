import Image from "next/image";
// Stand-in for products without one of our own photos: an illustration of the product type
// (bottle, can, bag, box…) tinted with its colour, on a department-tinted card with the name.
// Never shows a source store's photos.
import type { DepartmentSlug } from "@/config/store";
import { artFor } from "./art-kind";
import { ProductIllustration } from "./ProductIllustration";

type Tone = { bg: string; ink: string; accent: string; label: string };

const tones: Record<DepartmentSlug, Tone> = {
  groceries: { bg: "from-[#eef3e6] to-[#f8f5ec]", ink: "text-[#2f4a24]", accent: "text-[#6f8f4e]", label: "Market" },
  liquor: { bg: "from-[#f3e7d6] to-[#faf5ec]", ink: "text-[#5a2a1f]", accent: "text-[#b08d57]", label: "Wine & Spirits" },
  pharmacy: { bg: "from-[#e4eff3] to-[#f5f9fa]", ink: "text-[#1d4757]", accent: "text-[#4f8fa6]", label: "Pharmacy & Care" },
  celebrations: { bg: "from-[#f7e4e4] to-[#fcf5f2]", ink: "text-[#6b2a3a]", accent: "text-[#c77d8c]", label: "Celebrations" },
  experiences: { bg: "from-[#0b1b33] to-[#1c3156]", ink: "text-white", accent: "text-[#d9c08f]", label: "Experiences" },
  home: { bg: "from-[#e6eef0] to-[#f7f5ef]", ink: "text-[#0b1b33]", accent: "text-[#b08d57]", label: "Villa Essentials" },
};

const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 1.4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

function DeptIcon({ dept, className }: { dept: DepartmentSlug; className: string }) {
  const paths: Record<DepartmentSlug, React.ReactNode> = {
    groceries: <><path d="M4 9h16l-1.5 10a2 2 0 0 1-2 1.7h-9a2 2 0 0 1-2-1.7L4 9Z" /><path d="m8 9 3-5M16 9l-3-5" /></>,
    liquor: <><path d="M10 3h4v4.5c1.8.8 3 2.4 3 4.5v8a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1v-8c0-2.1 1.2-3.7 3-4.5V3Z" /><path d="M7 13h10" /></>,
    pharmacy: <><rect x="4" y="6" width="16" height="14" rx="2" /><path d="M9 6V4h6v2M12 10v6M9 13h6" /></>,
    celebrations: <><ellipse cx="12" cy="9" rx="5" ry="6" /><path d="M12 15l-1 2h2l-1-2M12 17c0 2-2 2-2 4" /></>,
    experiences: <><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" /><path d="M19 16l.7 1.8 1.8.7-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7L19 16Z" /></>,
    home: <><circle cx="12" cy="8" r="3.2" /><path d="M12 2.5v1.2M12 12.3v1.2M6.5 8H5.3M18.7 8h-1.2M3 20c3-2.5 6-2.5 9 0s6 2.5 9 0M3 17c3-2.5 6-2.5 9 0s6 2.5 9 0" /></>,
  };
  return (
    <svg viewBox="0 0 24 24" {...stroke} className={className} aria-hidden>
      {paths[dept]}
    </svg>
  );
}

/**
 * size "card": the name on the card (grids, product page). size "thumb": icon only, for small
 * thumbnails (cart, search) where text would be unreadable.
 */
export function ProductArt({ name, dept, size = "card" }: { name: string; dept: DepartmentSlug; size?: "card" | "thumb" }) {
  const t = tones[dept] ?? tones.home;
  const art = artFor(name, dept);
  if (art.kind === "generic") {
    // Nothing recognisable: the department icon, as before.
    return size === "thumb" ? (
      <div className={`flex h-full w-full items-center justify-center bg-gradient-to-br ${t.bg} ${t.accent}`} role="img" aria-label={name}>
        <DeptIcon dept={dept} className="h-1/2 w-1/2" />
      </div>
    ) : (
      <div className={`@container relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-br p-[9%] ${t.bg}`} role="img" aria-label={name}>
        <DeptIcon dept={dept} className={`absolute -bottom-[12%] -right-[12%] h-[62%] w-[62%] opacity-[0.12] ${t.ink}`} />
        <p className={`text-[clamp(8px,5.5cqw,12px)] font-semibold uppercase tracking-[0.18em] ${t.accent}`}>{t.label}</p>
        <p className={`relative line-clamp-4 font-display text-[clamp(13px,10cqw,30px)] font-medium leading-[1.15] ${t.ink}`}>{name}</p>
        <p className={`relative font-display text-[clamp(8px,5.5cqw,13px)] italic ${t.accent}`}>Cabo On Demand</p>
      </div>
    );
  }
  if (size === "thumb") {
    return (
      <div className={`flex h-full w-full items-center justify-center bg-gradient-to-br ${t.bg}`} role="img" aria-label={name}>
        <ProductIllustration art={art} className="h-[86%] w-[86%]" />
      </div>
    );
  }
  return (
    <div className={`@container relative flex h-full w-full flex-col overflow-hidden bg-gradient-to-br px-[8%] pb-[7%] pt-[7%] ${t.bg}`} role="img" aria-label={name}>
      <p className={`text-[clamp(7px,4.8cqw,11px)] font-semibold uppercase tracking-[0.18em] ${t.accent}`}>{t.label}</p>
      <ProductIllustration art={art} className="mx-auto my-[3%] h-[58%] w-full min-h-0 flex-1" />
      <p className={`line-clamp-2 text-center font-display text-[clamp(11px,7.6cqw,22px)] font-medium leading-[1.15] ${t.ink}`}>{name}</p>
    </div>
  );
}

/** Old carts may still hold source-store image paths; never render those. */
export const isOwnImage = (src: string | null | undefined): src is string =>
  !!src && !src.startsWith("/products/") && !/deliverycabo/i.test(src);

/** Ambience photos (flowers, cakes, fruit…) fill the frame; pack shots sit on white. */
export const isScene = (src: string | null | undefined) => !!src && src.endsWith("-scene.webp");

/** Our photo when there is one, otherwise the ProductArt card. */
export function ProductImage({
  src,
  name,
  dept,
  size = "card",
  imgClassName = "h-full w-full object-contain p-2 mix-blend-multiply",
  loading = "lazy",
  sizes,
}: {
  src: string | null | undefined;
  name: string;
  dept: DepartmentSlug;
  size?: "card" | "thumb";
  imgClassName?: string;
  loading?: "lazy" | "eager";
  /** Rendered width hint for next/image; defaults suit cards and thumbnails. */
  sizes?: string;
}) {
  if (!isOwnImage(src)) return <ProductArt name={name} dept={dept} size={size} />;
  // Resized and served as AVIF/WebP by next/image (remote hosts are allowed in next.config).
  const px = size === "thumb" ? 160 : 640;
  return (
    <Image
      src={src}
      alt={size === "thumb" ? "" : name}
      width={px}
      height={px}
      sizes={sizes ?? (size === "thumb" ? "80px" : "(min-width: 1024px) 220px, (min-width: 640px) 30vw, 45vw")}
      priority={loading === "eager"}
      loading={loading === "eager" ? undefined : "lazy"}
      className={isScene(src) ? "h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" : imgClassName}
    />
  );
}
