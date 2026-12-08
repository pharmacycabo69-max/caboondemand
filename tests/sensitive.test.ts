import { test } from "node:test";
import assert from "node:assert/strict";
import { isSensitiveUrl, pageViewParams } from "../src/lib/sensitive.ts";

const O = "https://www.caboondemand.com";

test("health pages are sensitive", () => {
  assert.ok(isSensitiveUrl("/medical", ""));
  assert.ok(isSensitiveUrl("/delivery/pharmacy-delivery", ""));
  assert.ok(isSensitiveUrl("/es/delivery/farmacia-a-domicilio", ""));
  assert.ok(isSensitiveUrl("/shop", "?d=pharmacy&c=12"));
  assert.ok(!isSensitiveUrl("/shop", "?d=liquor"));
  assert.ok(!isSensitiveUrl("/delivery/alcohol-delivery", ""));
});

test("sensitive page views are generic", () => {
  const p = pageViewParams({ origin: O, pathname: "/product/anacastel-minoxidil-5", search: "", title: "Anacastel Minoxidil 5% | Cabo On Demand", marked: true });
  assert.deepEqual(p, { sensitive: true, page_location: O + "/health", page_title: "Health & pharmacy" });
});

test("search terms never go in the page URL", () => {
  const p = pageViewParams({ origin: O, pathname: "/shop", search: "?q=pregnancy+test&d=groceries", title: "Shop", marked: false });
  assert.equal(p.page_location, O + "/shop?d=groceries");
  assert.equal(pageViewParams({ origin: O, pathname: "/shop", search: "?q=x", title: "Shop", marked: false }).page_location, O + "/shop");
});
