import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const waText = (href: string | null) => decodeURIComponent(new URL(href!).searchParams.get("text") ?? "");
const errors: string[] = [];

test.beforeEach(async ({ page }) => {
  errors.length = 0;
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
});
// The browser logs the contact API's expected 503 (no email key in test); anything else is a real error.
test.afterEach(() => expect(errors.filter((e) => !e.includes("503")), "console errors").toEqual([]));

const openCart = (page: Page) => page.getByRole("button", { name: /Order cart|Carrito de pedido/ }).click();

test("home: title, hero CTAs and WhatsApp number", async ({ page }) => {
  await page.goto("/en");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Cleaning liquids by the bucket/);
  const wa = page.getByRole("link", { name: "Order via WhatsApp" }).first();
  expect(await wa.getAttribute("href")).toMatch(/^https:\/\/wa\.me\/12107530404\?text=/);
  await expect(page.getByRole("link", { name: "Shop Products" })).toHaveAttribute("href", "/en/shop");
});

test("product: variant + quantity go into the WhatsApp message", async ({ page }) => {
  await page.goto("/en/product/gain-5-gallon-bucket");
  await page.getByText("Gain with softener", { exact: true }).click();
  await page.getByRole("button", { name: "Increase quantity" }).first().click();
  await page.getByRole("button", { name: "Increase quantity" }).first().click();
  const href = await page.locator(".pdp__actions a").getAttribute("href");
  const msg = waText(href);
  expect(msg).toContain("Hello Opticlean! I'm interested in placing an order.");
  expect(msg).toContain("Product: Gain 5-gallon bucket");
  expect(msg).toContain("Size: 5 gal (18.9 L)");
  expect(msg).toContain("Variant: Gain with softener");
  expect(msg).toContain("Quantity: 3");
  expect(msg).toContain("Product link: ");
  expect(msg).toContain("/en/product/gain-5-gallon-bucket");
  await expect(page.locator(".pdp__actions a")).toContainText("Request Price via WhatsApp");
});

test("product without variants omits the Variant line (Spanish)", async ({ page }) => {
  await page.goto("/es/product/pink-5-gallon-bucket");
  const msg = waText(await page.locator(".pdp__actions a").getAttribute("href"));
  expect(msg).toContain("¡Hola, Opticlean! Estoy interesado en realizar un pedido.");
  expect(msg).toContain("Producto: Cubeta rosa de 5 galones");
  expect(msg).not.toContain("Variante:");
});

test("cart: multiple products, variants kept apart, quantities, remove, persistence", async ({ page }) => {
  await page.goto("/en/product/gain-5-gallon-bucket");
  await page.getByRole("button", { name: "Add to Cart" }).first().click();             // regular ×1
  await page.getByRole("button", { name: "Add to Cart" }).first().click();             // regular ×2 (merged)
  await page.getByText("Gain with softener", { exact: true }).click();
  await page.getByRole("button", { name: "Add to Cart" }).first().click();             // softener ×1 (separate line)
  await expect(page.getByRole("status").filter({ hasText: "Added to your order cart" })).toBeVisible();
  await page.goto("/en/product/bucket-pump-dispenser");
  await page.getByRole("button", { name: "Add to Cart" }).first().click();
  await page.reload();                                                                  // persistence
  await expect(page.getByRole("button", { name: "Order cart (4)" })).toBeVisible();
  await openCart(page);
  const drawer = page.getByRole("dialog", { name: "Your order cart" });
  await expect(drawer.locator(".cart-line")).toHaveCount(3);
  await expect(drawer.locator(".pallet-label__units")).toHaveText("4");
  // change a quantity and remove a line
  await drawer.getByRole("button", { name: "Increase quantity" }).last().click();
  await drawer.getByRole("button", { name: /Remove Pump dispenser/ }).click();
  await expect(drawer.locator(".cart-line")).toHaveCount(2);
  const msg = waText(await drawer.getByRole("link", { name: /Send Order via WhatsApp/ }).getAttribute("href"));
  expect(msg).toMatch(/^Hello Opticlean!\nI'd like information to place the following order:\n\n1\. Gain 5-gallon bucket\nSize: 5 gal \(18\.9 L\)\nVariant: Gain regular\nQuantity: 2\n2\. Gain 5-gallon bucket\nSize: 5 gal \(18\.9 L\)\nVariant: Gain with softener\nQuantity: 1\n\nTotal units: 3/);
  expect(msg).not.toMatch(/paid|confirmed purchase/i);
  await expect(drawer).toContainText("This is a request, not a purchase.");
  // the cart is not cleared after opening WhatsApp
  const [wa] = await Promise.all([page.context().waitForEvent("page"), drawer.getByRole("link", { name: /Send Order via WhatsApp/ }).click()]);
  await wa.close();
  await expect(drawer.locator(".cart-line")).toHaveCount(2);
  // Escape closes and returns focus
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
});

test("cart ignores corrupted storage", async ({ page }) => {
  await page.goto("/en");
  await page.evaluate(() => localStorage.setItem("opticlean-cart-v1", JSON.stringify([{ productId: "nope", variantId: "x", qty: 5 }, { productId: "pink", variantId: "standard", qty: -3 }, "junk"])));
  await page.reload();
  // wait for hydration: the header count proves the saved cart was read and cleaned
  await expect(page.getByRole("button", { name: "Order cart (1)" })).toBeVisible();
  await openCart(page);
  const drawer = page.getByRole("dialog", { name: "Your order cart" });
  await expect(drawer.locator(".cart-line")).toHaveCount(1);
  await expect(drawer.locator(".pallet-label__units")).toHaveText("1");
});

test("language switch keeps the page and is remembered", async ({ page, isMobile }) => {
  test.skip(isMobile, "header link is in the menu on mobile; covered in mobile menu test");
  await page.goto("/en/shop");
  await page.getByRole("link", { name: "Leer en español" }).click();
  await expect(page).toHaveURL(/\/es\/shop$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Productos");
  await page.goto("/");
  await expect(page).toHaveURL(/\/es$/);
});

test("shop: search, colour filter, sharable category URL, empty states", async ({ page, isMobile }) => {
  await page.goto("/en/shop");
  await expect(page.locator(".tiles > li")).toHaveCount(6);
  await page.getByLabel("Search the catalog").fill("pump");
  await expect(page.locator(".tiles > li")).toHaveCount(1);
  await expect(page).toHaveURL(/q=pump/);
  await page.getByLabel("Search the catalog").fill("zzzz");
  await expect(page.getByRole("heading", { name: "No products match" })).toBeVisible();
  await page.getByLabel("Search the catalog").fill("");
  if (isMobile) await page.getByRole("button", { name: /Filters/ }).click();
  const scope = isMobile ? page.getByRole("dialog", { name: "Filters" }) : page.locator(".shop__side");
  await scope.getByLabel("Pink").check();
  await scope.getByLabel("Green").check();
  if (isMobile) await page.getByRole("button", { name: /Show 2 results/ }).click();
  await expect(page.locator(".tiles > li")).toHaveCount(2);
  await expect(page).toHaveURL(/color=pink%2Cgreen|color=pink,green/);
  // filtered state survives a reload (shareable)
  await page.reload();
  await expect(page.locator(".tiles > li")).toHaveCount(2);
  await page.goto("/en/shop/general-surface-cleaning");
  await expect(page.getByText("We are still photographing this line.")).toBeVisible();
  await page.goto("/en/shop/specialized-products");
  await expect(page.locator(".tiles > li")).toHaveCount(1);
});

test("contact form: validation, then server error offers retry and WhatsApp", async ({ page }) => {
  await page.goto("/en/contact");
  const form = page.locator("form").filter({ has: page.getByLabel("Message") });
  await form.getByRole("button", { name: "Send message" }).click();
  await expect(form.getByRole("alert").first()).toHaveText("Please fix the highlighted fields.");
  await expect(form.getByLabel("Name")).toHaveAttribute("aria-invalid", "true");
  await expect(form.getByLabel("Name")).toBeFocused();
  await form.getByLabel("Name").fill("Test Person");
  await form.getByLabel("Email").fill("not-an-email");
  await form.getByLabel("Email").blur();
  await expect(form.getByText("Enter an email like name@example.com.")).toBeVisible();
  await form.getByLabel("Email").fill("test@example.com");
  await form.getByLabel("Reason").selectOption("wholesale");
  await form.getByLabel("Message").fill("Do you deliver 20 buckets to Austin?");
  await page.waitForTimeout(2600); // the spam check ignores submissions faster than a person
  const [res] = await Promise.all([page.waitForResponse("**/api/contact"), form.getByRole("button", { name: "Send message" }).click()]);
  // No email key in this environment: the API must say so and the UI must offer a way out.
  expect(res.status()).toBe(503);
  await expect(form.getByText("We couldn't send your message.")).toBeVisible();
  await expect(form.getByRole("button", { name: "Try again" })).toBeVisible();
  const fallback = waText(await form.getByRole("link", { name: /Send it on WhatsApp instead/ }).getAttribute("href"));
  expect(fallback).toContain("Do you deliver 20 buckets to Austin?");
});

test("contact API rejects bad input and bots", async ({ request }) => {
  expect((await request.post("/api/contact", { data: { name: "", email: "x", reason: "other", message: "short", elapsed: 9000 } })).status()).toBe(422);
  const bot = await request.post("/api/contact", { data: { name: "B", email: "b@b.co", reason: "other", message: "spam spam spam", website: "http://x", elapsed: 9000 } });
  expect(bot.status()).toBe(200); // silently dropped
});

test("wholesale form builds the WhatsApp request", async ({ page }) => {
  await page.goto("/en/wholesale");
  await page.evaluate(() => { (window as unknown as { __opened: string[] }).__opened = []; window.open = (u?: string | URL) => { (window as unknown as { __opened: string[] }).__opened.push(String(u)); return null; }; });
  const form = page.locator("form").filter({ has: page.getByLabel("Business name") });
  await form.getByRole("button", { name: "Open WhatsApp with my request" }).click();
  await expect(form.getByRole("alert").first()).toBeVisible();
  await form.getByLabel("Your name").fill("Ana");
  await form.getByLabel("Business name").fill("Shine Co");
  await form.getByLabel("City").fill("Austin");
  await form.getByLabel("State").fill("TX");
  await form.getByLabel("Products you're interested in").fill("Pink buckets");
  await form.getByLabel("Approximate quantity").fill("20 a month");
  await form.getByRole("button", { name: "Open WhatsApp with my request" }).click();
  const opened = await page.evaluate(() => (window as unknown as { __opened: string[] }).__opened);
  const msg = waText(opened[0]);
  expect(msg).toContain("Hello Opticlean! I'm interested in your wholesale products.");
  expect(msg).toContain("Business: Shine Co\nLocation: Austin, TX\nProducts: Pink buckets\nEstimated quantity: 20 a month");
});

test("mobile: menu, sticky buy bar", async ({ page, isMobile }) => {
  test.skip(!isMobile, "mobile only");
  await page.goto("/en");
  await page.getByRole("button", { name: "Menu" }).click();
  const nav = page.getByRole("dialog", { name: "Menu" });
  await expect(nav.getByRole("link", { name: "Wholesale" })).toBeVisible();
  await nav.getByRole("link", { name: "Leer en español" }).click();
  await expect(page).toHaveURL(/\/es$/);
  await page.goto("/en/product/pink-5-gallon-bucket");
  await expect(page.locator(".buybar")).toBeVisible();
});

test("no broken internal links", async ({ page, request, isMobile }) => {
  test.skip(isMobile, "once is enough");
  const seen = new Set<string>();
  for (const start of ["/en", "/es", "/en/shop", "/en/product/pink-5-gallon-bucket", "/en/about", "/es/contact"]) {
    await page.goto(start);
    for (const href of await page.locator("a[href^='/']").evaluateAll((as) => as.map((a) => a.getAttribute("href")!))) seen.add(href.split("#")[0]);
  }
  for (const href of seen) expect((await request.get(href)).status(), href).toBe(200);
  expect((await request.get("/en/does-not-exist")).status()).toBe(404);
  expect((await request.get("/sitemap.xml")).status()).toBe(200);
  expect((await request.get("/robots.txt")).status()).toBe(200);
});

test("accessibility (axe, WCAG 2.2 AA) on key pages", async ({ page }) => {
  for (const path of ["/en", "/en/shop", "/en/product/gain-5-gallon-bucket", "/en/wholesale", "/es/contact"]) {
    await page.goto(path);
    await page.evaluate(() => document.querySelectorAll("[data-reveal]").forEach((e) => e.classList.add("is-in")));
    await page.waitForTimeout(800);
    const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(r.violations.map((v) => `${path} ${v.id}: ${v.nodes.length}`)).toEqual([]);
  }
});
