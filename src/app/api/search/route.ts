import { NextResponse } from "next/server";
import { getProductById, searchProducts, type Product } from "@/lib/catalog";

const hit = (p: Product) => ({
  id: p.id,
  slug: p.slug,
  name: p.name,
  price: p.price,
  image: p.image,
  department: p.department,
  purchasable: p.purchasable,
});

// Instant search for the header box: GET /api/search?q=tequila → top matches and total.
// Specific products (cart quick-adds): GET /api/search?ids=1,2,3 → those, in order, if purchasable.
export function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const cache = { headers: { "Cache-Control": "public, max-age=60, s-maxage=300" } };

  const ids = params.get("ids");
  if (ids) {
    const items = ids
      .split(",")
      .slice(0, 24)
      .map((id) => getProductById(Number(id)))
      .filter((p): p is Product => !!p && p.purchasable && p.inStock);
    return NextResponse.json({ total: items.length, items: items.map(hit) }, cache);
  }

  const q = (params.get("q") ?? "").trim().slice(0, 80);
  if (q.length < 2) return NextResponse.json({ total: 0, items: [] });
  const { total, items, corrected } = searchProducts({ q, pageSize: 6 });
  return NextResponse.json({ total, items: items.map(hit), ...(corrected ? { corrected } : {}) }, cache);
}
