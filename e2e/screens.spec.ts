import { test } from "@playwright/test";

// Full-page captures for QA-REPORT.md. Reveal animations are forced visible so nothing is mid-fade.
const pages = [
  ["home-en", "/en"], ["home-es", "/es"], ["shop", "/en/shop"], ["category-empty", "/en/shop/air-fresheners"],
  ["product", "/en/product/green-5-gallon-bucket"], ["about", "/en/about"], ["wholesale", "/es/wholesale"],
  ["contact", "/en/contact"], ["legal", "/en/legal/privacy"], ["404", "/en/nope"],
] as const;

for (const [name, path] of pages) {
  test(`screenshot ${name}`, async ({ page }, info) => {
    await page.goto(path);
    await page.evaluate(() => document.querySelectorAll("[data-reveal]").forEach((e) => e.classList.add("is-in")));
    // walk the page so lazy images load, then return to the top
    for (let y = 0; y < (await page.evaluate(() => document.body.scrollHeight)); y += 600) { await page.mouse.wheel(0, 600); await page.waitForTimeout(60); }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(900);
    await page.screenshot({ path: `qa/screenshots/${info.project.name}-${name}.png`, fullPage: true });
  });
}

test("screenshot cart drawer", async ({ page }, info) => {
  await page.goto("/en/product/green-5-gallon-bucket");
  await page.getByRole("button", { name: "Add to Cart" }).first().click();
  await page.goto("/en/product/pink-5-gallon-bucket");
  await page.getByRole("button", { name: "Add to Cart" }).first().click();
  await page.getByRole("button", { name: /Order cart/ }).click();
  await page.waitForTimeout(600);
  await page.getByText("Message preview").click();
  await page.screenshot({ path: `qa/screenshots/${info.project.name}-cart.png` });
});
