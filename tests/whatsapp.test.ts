// node --test tests/  (Node 23.6+ runs TypeScript directly)
import { test } from "node:test";
import assert from "node:assert/strict";
import en from "../content/i18n/en.ts";
import es from "../content/i18n/es.ts";
import { waLink, productMessage, cartMessage, wholesaleMessage } from "../lib/whatsapp.ts";

test("link uses the configured number and encodes the message", () => {
  const url = waLink("¡Hola! 5 gal & más\nok");
  assert.ok(url.startsWith("https://wa.me/12107530404?text="));
  assert.equal(decodeURIComponent(url.split("text=")[1]), "¡Hola! 5 gal & más\nok");
  assert.ok(!url.includes(" ") && !url.includes("&más"));
});

test("product message omits missing fields", () => {
  const m = productMessage(en.wa, { name: "Pink 5-gallon bucket", size: "5 gal", variant: null, quantity: 3 }, "https://x/p");
  assert.equal(m, [
    "Hello Opticlean! I'm interested in placing an order.",
    "Product: Pink 5-gallon bucket", "Size: 5 gal", "Quantity: 3",
    "Could you please confirm the price, availability and shipping options?",
    "Product link: https://x/p", "Thank you!",
  ].join("\n"));
});

test("cart message numbers items and totals units (Spanish)", () => {
  const m = cartMessage(es.wa, [
    { name: "Cubeta rosa", size: "5 gal", quantity: 2 },
    { name: "Cubeta verde", size: "5 gal", variant: "Tapa azul", quantity: 4 },
  ]);
  assert.match(m, /^¡Hola, Opticlean!\n/);
  assert.match(m, /1\. Cubeta rosa\nPresentación: 5 gal\nCantidad: 2\n2\. Cubeta verde\nPresentación: 5 gal\nVariante: Tapa azul\nCantidad: 4/);
  assert.match(m, /Total de unidades: 6/);
  assert.doesNotMatch(m, /confirmad|pagado/i);
});

test("wholesale message skips empty comments", () => {
  const m = wholesaleMessage(en.wa, { name: "Ana", business: "Shine Co", city: "Austin", state: "TX", products: "Pink buckets", quantity: "20/month", comments: "  " });
  assert.match(m, /Business: Shine Co\nLocation: Austin, TX/);
  assert.doesNotMatch(m, /Comments/);
});
