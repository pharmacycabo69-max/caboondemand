// Downloads product images referenced in src/data/catalog.json, resizes them to
// WebP (max 600x600) into public/products/<id>.webp and rewrites the catalog to
// serve them from caboondemand.com. Already-mirrored images are skipped unless
// their source URL changed (tracked in src/data/image-manifest.json).
//
//   npm run mirror:images
import { mkdir, readFile, writeFile, access, unlink } from "node:fs/promises";
import sharp from "sharp";

const root = new URL("../", import.meta.url);
const CATALOG = new URL("src/data/catalog.json", root);
const MANIFEST = new URL("src/data/image-manifest.json", root);
const OUT_DIR = new URL("public/products/", root);
const CONCURRENCY = 8;
const SIZE = 600;
// Experiences are shown as full-width photo banners, so they are kept large and sharper.
const PHOTO_ROOTS = new Set([258]);
const PHOTO_SIZE = 2000;

const catalog = JSON.parse(await readFile(CATALOG, "utf8"));
const parentOf = new Map(catalog.categories.map((c) => [c.id, c.parent]));
const isPhoto = (p) =>
  p.categories.some((id) => {
    for (let c = id, n = 0; c && n < 20; c = parentOf.get(c), n++) if (PHOTO_ROOTS.has(c)) return true;
    return false;
  });
const manifest = JSON.parse(await readFile(MANIFEST, "utf8").catch(() => "{}"));
await mkdir(OUT_DIR, { recursive: true });

const exists = (u) => access(u).then(() => true, () => false);
let mirrored = 0, skipped = 0, failed = 0;

async function mirror(p) {
  // The source URL is whatever sync-catalog wrote (remote) or what we recorded before.
  const source = p.image?.startsWith("http") ? p.image : p.sourceImage;
  if (!source) return;
  p.sourceImage = source;
  const file = new URL(`${p.id}.webp`, OUT_DIR);
  const local = `/products/${p.id}.webp`;
  const photo = isPhoto(p);
  // Large images are recorded as "<url>#<size>" so a size change re-mirrors them.
  const key = photo ? `${source}#${PHOTO_SIZE}` : source;
  if (manifest[p.id] === key && (await exists(file))) {
    p.image = local;
    skipped++;
    return;
  }
  try {
    const res = await fetch(source, { signal: AbortSignal.timeout(30_000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const input = Buffer.from(await res.arrayBuffer());
    const out = await sharp(input)
      .rotate()
      .resize(photo ? PHOTO_SIZE : SIZE, photo ? PHOTO_SIZE : SIZE, { fit: "inside", withoutEnlargement: true })
      .flatten({ background: "#ffffff" })
      .webp({ quality: photo ? 82 : 72 })
      .toBuffer();
    await writeFile(file, out);
    manifest[p.id] = key;
    p.image = local;
    mirrored++;
  } catch (err) {
    // Keep the remote URL so the product still shows an image.
    p.image = source;
    failed++;
    console.warn(`image ${p.id}: ${err.message}`);
  }
}

const queue = [...catalog.products];
await Promise.all(
  Array.from({ length: CONCURRENCY }, async () => {
    while (queue.length) await mirror(queue.shift());
  }),
);

// Remove files for products that left the catalog.
const ids = new Set(catalog.products.map((p) => String(p.id)));
for (const id of Object.keys(manifest)) {
  if (!ids.has(id)) {
    await unlink(new URL(`${id}.webp`, OUT_DIR)).catch(() => {});
    delete manifest[id];
  }
}

await writeFile(CATALOG, JSON.stringify(catalog));
await writeFile(MANIFEST, JSON.stringify(manifest, null, 0));
console.log(`images: ${mirrored} mirrored, ${skipped} unchanged, ${failed} failed`);
