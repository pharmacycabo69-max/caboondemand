import { NextResponse } from "next/server";
import { getProductById } from "@/lib/catalog";

// Current prices for the products in a saved cart: GET /api/prices?ids=1,2,3
// The cart keeps a display price in the browser; this keeps it in step with the catalog.
export function GET(req: Request) {
  const ids = (new URL(req.url).searchParams.get("ids") ?? "")
    .split(",")
    .map(Number)
    .filter((n) => Number.isInteger(n) && n > 0)
    .slice(0, 200);
  const prices: Record<number, number | null> = {};
  for (const id of ids) {
    const p = getProductById(id);
    prices[id] = p && p.purchasable ? p.price : null;
  }
  return NextResponse.json({ prices });
}
