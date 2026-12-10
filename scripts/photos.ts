// Product photos for the own catalog.
//
//   npm run photos -- list liquor                       # shot list → docs/catalog/photo-shotlist-liquor.csv
//   npm run photos -- add <folder>                      # preview: which files match which products
//   npm run photos -- add <folder> --apply              # process and publish (own photos)
//   npm run photos -- add <folder> --rights supplier_licensed --source "Supplier name" --apply
//   npm run photos -- add <folder> --rights open_license --apply     # needs <folder>/sources.json (link + credit per file)
//
//   add `--fit cover` for ambience photos (flowers, cakes, fruit): fills the square, saved as <id>-scene.webp;
//   sources.json may set "position" per file (centre, north, east, attention…).
//
// Name each file after the product's SKU (COD-21827.jpg), its id (821827.jpg) or its slug
// (tequila-clase-azul-plata-750-ml.jpg). JPG, PNG or WebP; iPhone users: Settings → Camera →
// Formats → "Most Compatible" so photos come out as JPG.
//
// Each photo is straightened (EXIF), trimmed of plain background, centred on a white
// 1200×1200 square and saved as /public/photos/products/<id>.webp. The product then gets
// image, imageRights and imageSource in src/data/own-catalog.json. Only photos we took or
// have written permission to use: never photos copied from other stores or brand websites.
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from "node:fs";
import { extname, basename, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { IMAGE_RIGHTS, validateProduct, type OwnCatalogProduct, type ImageRights } from "../src/lib/own-catalog.ts";

const root = new URL("../", import.meta.url);
const file = (p: string) => new URL(p, root);
const args = process.argv.slice(2);
const flag = (name: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const positional = args.filter((a, i) => !a.startsWith("--") && !(i > 0 && args[i - 1].startsWith("--") && args[i - 1] !== "--apply"));
const [command, target] = positional;

const catalogPath = file("src/data/own-catalog.json");
const products: OwnCatalogProduct[] = JSON.parse(readFileSync(catalogPath, "utf8"));
const save = () => writeFileSync(catalogPath, "[\n" + products.map((p) => JSON.stringify(p)).join(",\n") + "\n]\n");

// Department of a category: its nearest ancestor that is a department root (same rule as the store).
type Cat = { id: number; name: string; parent: number };
const cats = new Map<number, Cat>(
  (JSON.parse(readFileSync(file("src/data/catalog.json"), "utf8")).categories as Cat[]).map((c) => [c.id, c]),
);
const storeSrc = readFileSync(file("src/config/store.ts"), "utf8");
const deptRoots = new Map<number, string>();
for (const m of storeSrc.matchAll(/slug: "(\w+)"[^\n]*roots: \[([\d, ]+)\]/g)) {
  for (const r of m[2].split(",")) deptRoots.set(Number(r), m[1]);
}
function departmentOf(categoryId: number) {
  for (let c = cats.get(categoryId); c; c = c.parent ? cats.get(c.parent) : undefined) {
    const d = deptRoots.get(c.id);
    if (d) return d;
  }
  return "home";
}
const suppliers = new Set<string>(
  (JSON.parse(readFileSync(file("src/data/suppliers.json"), "utf8")) as { id: string }[]).map((s) => s.id),
);
const categoryName =(id: number) => cats.get(id)?.name ?? String(id);
const csv = (v: unknown) => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));

if (command === "list") {
  const dept = target ?? "liquor";
  const rows = products
    .filter((p) => p.status !== "archived" && departmentOf(p.category) === dept)
    .sort((a, b) => categoryName(a.category).localeCompare(categoryName(b.category)) || a.name.localeCompare(b.name));
  const out = [
    "sku,file_name,has_photo,category,name,size,price_usd",
    ...rows.map((p) =>
      [p.sku, `${p.sku}.jpg`, p.image ? "yes" : "no", categoryName(p.category), p.name, [p.size, p.unit].filter(Boolean).join(" "), (p.retailPrice / 100).toFixed(2)]
        .map(csv)
        .join(","),
    ),
  ];
  const path = `docs/catalog/photo-shotlist-${dept}.csv`;
  writeFileSync(file(path), "﻿" + out.join("\n") + "\n");
  console.log(`${rows.length} products (${rows.filter((p) => !p.image).length} without photo) → ${path}`);
} else if (command === "add" && target) {
  const apply = args.includes("--apply");
  const rights = (flag("rights") ?? "own_photo") as ImageRights;
  const cover = flag("fit") === "cover";
  const source = flag("source");
  if (!IMAGE_RIGHTS.includes(rights) || rights === "none") throw new Error(`--rights must be one of ${IMAGE_RIGHTS.filter((r) => r !== "none").join(", ")}`);
  // Optional <folder>/sources.json: { "COD-1.jpg": { "source": "https://…", "credit": "Photo: …, CC BY-SA 4.0" } }
  const perFile: Record<string, { source?: string; credit?: string; position?: string }> = existsSync(join(target, "sources.json"))
    ? JSON.parse(readFileSync(join(target, "sources.json"), "utf8"))
    : {};
  if (rights !== "own_photo" && !source && !Object.keys(perFile).length) throw new Error(`--rights ${rights} needs --source "who gave written permission" (or sources.json)`);

  const bySku = new Map(products.map((p) => [p.sku.toLowerCase(), p]));
  const byId = new Map(products.map((p) => [String(p.id), p]));
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  const files = readdirSync(target).filter((f) => /\.(jpe?g|png|webp)$/i.test(f));
  const skipped = readdirSync(target).filter((f) => !files.includes(f));
  const outDir = file("public/photos/products/");
  mkdirSync(outDir, { recursive: true });

  let done = 0;
  const unmatched: string[] = [];
  for (const f of files) {
    const key = basename(f, extname(f)).trim().toLowerCase();
    const p = bySku.get(key) ?? byId.get(key) ?? bySlug.get(key);
    if (!p) { unmatched.push(f); continue; }
    const input = join(target, f);
    const meta = await sharp(input).metadata();
    const small = Math.max(meta.width ?? 0, meta.height ?? 0) < 800;
    console.log(`${f} → ${p.sku} ${p.name}${small ? "  (low resolution: retake if possible)" : ""}`);
    if (!apply) continue;

    const upright = await sharp(input).rotate().flatten({ background: "#ffffff" }).toBuffer();
    let trimmed = upright;
    if (!cover) try { trimmed = await sharp(upright).trim({ threshold: 18 }).toBuffer(); } catch { /* busy background: keep the full frame */ }
    const name = cover ? `${p.id}-scene.webp` : `${p.id}.webp`;
    const out = fileURLToPath(new URL(name, outDir));
    if (cover) await sharp(upright).resize(1000, 1000, { fit: "cover", position: perFile[f]?.position ?? "attention" }).webp({ quality: 82 }).toFile(out);
    else await sharp(trimmed)
      .resize(1040, 1040, { fit: "contain", background: "#ffffff" })
      .extend({ top: 80, bottom: 80, left: 80, right: 80, background: "#ffffff" })
      .webp({ quality: 82 })
      .toFile(out);
    p.image = `/photos/products/${name}`;
    p.imageRights = rights;
    const src = perFile[f]?.source ?? source;
    const credit = perFile[f]?.credit ?? flag("credit");
    if (rights !== "own_photo" && !src) throw new Error(`${f}: no source for a ${rights} photo`);
    if (src) p.imageSource = src; else delete p.imageSource;
    if (credit) p.imageCredit = credit; else delete p.imageCredit;
    const { errors } = validateProduct(p, new Set(cats.keys()), suppliers);
    if (errors.length) throw new Error(`${p.sku}: ${errors.join("; ")}`);
    done++;
  }
  if (apply && done) save();
  console.log(`\n${files.length - unmatched.length} matched, ${apply ? `${done} published` : "preview only (add --apply to publish)"}.`);
  if (unmatched.length) console.log(`No product for: ${unmatched.join(", ")} (name files by SKU, e.g. COD-21827.jpg)`);
  if (skipped.length) console.log(`Skipped (not JPG/PNG/WebP): ${skipped.join(", ")}`);
} else {
  console.log("Usage:\n  npm run photos -- list <department>\n  npm run photos -- add <folder> [--rights own_photo|supplier_licensed|manufacturer_licensed|stock_licensed] [--source \"...\"] [--credit \"...\"] [--apply]");
}
