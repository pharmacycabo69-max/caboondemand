import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const own = JSON.parse(readFileSync(new URL("../src/data/own-catalog.json", import.meta.url), "utf8")) as {
  sku: string; id: number; image?: string; imageRights: string; imageSource?: string;
}[];

test("every product photo exists on disk and has documented rights", () => {
  for (const p of own.filter((x) => x.image)) {
    assert.ok([`/photos/products/${p.id}.webp`, `/photos/products/${p.id}-scene.webp`].includes(p.image!), `${p.sku}: photo path`);
    assert.ok(existsSync(new URL(`../public${p.image}`, import.meta.url)), `${p.sku}: ${p.image} is missing`);
    assert.notEqual(p.imageRights, "none", `${p.sku}: photo without rights`);
    if (p.imageRights !== "own_photo") assert.ok(p.imageSource, `${p.sku}: licensed photo needs imageSource`);
  }
});
