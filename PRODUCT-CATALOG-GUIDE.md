# Catalog guide — add or update products

All products live in **`content/products.json`**; categories in **`content/categories.json`**. No component needs to change. After editing, run `npm run build` (or push to the hosting, which builds automatically). The build fails loudly on broken JSON.

## 1. Add the photos

1. Put the original photo in `assets/img/`.
2. Add a line to `scripts/build-images.mjs` → `jobs`:
   `["bucket-white", "my-photo.jpeg", null, 1200]` (name, file, optional crop `[x, y, w, h]` as fractions, max width).
   (The script prefixes `assets/img/WhatsApp Image 2026-12-03 at ` to file names; for other names edit `SRC` or give the full name after that prefix.)
3. Run `npm run images`. The file appears as `public/img/bucket-white.webp`.

For the catalog tiles the site uses transparent packshots (`public/img/p-<name>.webp`): save a background-free PNG of the product as `assets/cutouts/<name>.png`, add `<name>` to `names` in `scripts/build-cutouts.mjs`, run `npm run cutouts`, and point the product's image `src` at `/img/p-<name>.webp`.

Tip: shoot every product at the same angle, distance and light, against a plain wall. The catalog presents products as "specimens" on colour tiles, so consistency is what makes it look premium.

## 2. Add the product

Copy an existing entry in `content/products.json` and change it. Fields:

```jsonc
{
  "id": "white",                         // unique, short, never change once live (carts use it)
  "slug": "white-5-gallon-bucket",       // the URL: /en/product/white-5-gallon-bucket
  "sku": null,                           // or "OPT-WHT-5"
  "name":        { "en": "…", "es": "…" },
  "summary":     { "en": "one line for lists", "es": "…" },
  "description": { "en": "…", "es": "…" },
  "category": "laundry-care",            // a slug from categories.json
  "color": "pink",                       // tile colour: pink | sky | lilac | green | orange
  "bucketColor": { "en": "White", "es": "Blanca" },   // shown in the colour filter; null to leave out
  "images": [ { "src": "/img/bucket-white.webp", "alt": { "en": "…", "es": "…" } } ],
  "variants": [
    { "id": "standard", "label": null, "size": { "en": "5 gal (18.9 L)", "es": "5 gal (18.9 L)" }, "image": 0, "price": null }
  ],
  "price": null,                         // number in USD only when confirmed, e.g. 64.5
  "currency": "USD",
  "availability": "ask",                 // ask | in_stock | out_of_stock
  "featured": true,                      // appears on the home page
  "active": true,                        // false hides it everywhere without deleting it
  "features": { "en": ["…"], "es": ["…"] },
  "usage":    { "en": [], "es": [] },    // only verified instructions; empty shows "ask for the SDS"
  "safety":   { "en": ["…"], "es": ["…"] },   // from the label / SDS only
  "related": ["bucket-pump-dispenser"],  // slugs
  "pending": [],                         // what still needs confirmation (internal note)
  "seo": { "title": { "en": "…", "es": "…" }, "description": { "en": "…", "es": "…" } }
}
```

### Prices
- A price shows **only** when `price` (or a variant `price`) is a number **and** `availability` is not `"ask"`.
- With a price, the button reads "Buy via WhatsApp" and the cart shows an estimated subtotal; without, "Request Price via WhatsApp" and "Prices are confirmed by Opticlean".
- A Product `Offer` is added to structured data only when a price is shown. Never add ratings or reviews by hand.

### Variants (sizes, scents, lid colours)
Each variant has its own `id`, optional `label` (e.g. scent), optional `size`, the index of its photo in `images`, and an optional `price`. The selector appears automatically when there are two or more. The cart keeps different variants of the same product on separate lines.

## 3. Categories

`content/categories.json` — `slug` (URL), `name`, `description`, `color`, `image` (or `null` for a drawn pictogram). A category with no products still has a page with an "ask on WhatsApp" message and is hidden from the sitemap and search engines until it has products. Set `"provisional": true` while a category is unconfirmed (internal note).

## 4. Seasonal pop-up

`content/promotions.json`:

```jsonc
{
  "id": "spring-2027",        // change the id for each new promotion
  "active": true,             // false = never shows
  "start": "2027-03-01", "end": "2027-03-31",   // inclusive, UTC dates
  "image": "/img/bucket-wall.webp",
  "title": { "en": "…", "es": "…" }, "text": { "en": "…", "es": "…" }, "cta": { "en": "…", "es": "…" },
  "product": null, "category": "laundry-care"
}
```

It appears once per browser session after 6 seconds, never on Contact or Wholesale, never while the cart or menu is open or someone is typing. Its button opens WhatsApp with the promotion's title. No countdowns, no invented discounts.

## 5. Business data and texts

- Phone/WhatsApp, e-mail, address, hours, socials, payment methods: `content/site.ts` (the WhatsApp number is set **only** there).
- Any visible text: `content/i18n/en.ts` and `content/i18n/es.ts` (same keys in both; TypeScript refuses a Spanish file with a missing key).
- Legal pages: `content/legal.ts` (set `approved: true` after review to remove the draft banner and allow indexing).

## Maintenance procedure

1. Client sends changes (photo, name, price, text) by WhatsApp or e-mail.
2. Edit the files above; run `npm test` and `npm run build` locally (or open a pull request and let Vercel/Netlify build a preview).
3. Check the preview URL on a phone; publish.
Scope and frequency of updates follow the maintenance terms of the contract.
