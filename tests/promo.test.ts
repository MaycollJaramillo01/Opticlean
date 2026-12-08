import { test } from "node:test";
import assert from "node:assert/strict";
import { activePromotion, type Promo } from "../lib/promo.ts";
import shipped from "../content/promotions.json" with { type: "json" };

const base = shipped[0] as Promo;
test("no promotion is live by default", () => assert.equal(activePromotion(), undefined));
test("an active promotion shows only between its dates", () => {
  const p = { ...base, active: true, start: "2027-03-01", end: "2027-03-31" };
  assert.equal(activePromotion([p], new Date("2027-02-28T12:00:00Z")), undefined);
  assert.equal(activePromotion([p], new Date("2027-03-15T12:00:00Z"))?.id, p.id);
  assert.equal(activePromotion([p], new Date("2027-04-01T12:00:00Z")), undefined);
  assert.equal(activePromotion([{ ...p, active: false }], new Date("2027-03-15T12:00:00Z")), undefined);
});
