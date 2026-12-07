import { test } from "node:test";
import assert from "node:assert/strict";
import { artFor } from "../src/components/store/art-kind.ts";

test("product illustrations follow the product type", () => {
  const cases: [string, Parameters<typeof artFor>[1], string][] = [
    ["Tequila Clase Azul Plata 750 ml", "liquor", "spirit"],
    ["Jack Daniel's & Coca-Cola 4 pack 355 ml", "liquor", "can"],
    ["Skyy Vodka Ready to Drink Can 355 ml", "liquor", "can"],
    ["Veuve Clicquot Yellow Label Champagne 750 ml", "liquor", "sparkling"],
    ["Unicorn Cake", "celebrations", "cake"],
    ["Flower Garden Cake", "celebrations", "cake"],
    ["Deep Love Rose & Lily Basket", "celebrations", "flowers"],
    ["Doritos Chili & Lime 305 g", "groceries", "bag"],
    ["Avène Cleanance Micellar Water 400 ml", "pharmacy", "pump"],
    ["Set 6 Glasses Tequileros Libbey", "home", "cup"],
    ["Villa Proposal", "experiences", "generic"],
  ];
  for (const [name, dept, kind] of cases) assert.equal(artFor(name, dept).kind, kind, name);
});
