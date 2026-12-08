# QA report — 2026-12-07

All checks below were run on the **production build** (`next build` + `next start`) on Windows 11, Node 26.12, using the installed Microsoft Edge (Playwright) and Google Chrome (Lighthouse 12). Nothing here is a target presented as a result; every number was measured.

## 0. v2 store redesign (2026-12-07, night)

The whole front end was redesigned as a commercial store (see `DESIGN-SYSTEM.md`). Re-run on the production build after the redesign:

- Build OK, TypeScript OK, unit 6/6, end-to-end **45 pass / 3 skipped** (desktop + mobile), axe WCAG 2.2 AA **0 violations** on home, shop, product, wholesale, contact.
- design-taste-frontend inspector, home at 1440/768/390: **0 FAIL**, 2 WARN defended (font: Plus Jakarta Sans instead of the Fontshare-only General Sans; "empty middle" on the contact band is a mis-measurement, the section is two adjacent columns). Shop and product pages: 0 FAIL. Lint: 0 FAIL.
- No horizontal overflow at 320 px on home, shop and product (ES, the longest strings).
- SEO tags unchanged by the redesign: one h1 per page, titles, descriptions, canonical, hreflang en/es/x-default, JSON-LD (WholesaleStore, WebSite, BreadcrumbList, Product, FAQPage), alt text on every image. The home h1 now names the product ("Cleaning liquids by the bucket").
- Lighthouse 12.8.2 on v2 (production build, localhost; mobile = default simulated slow 4G + 4× CPU, desktop = `--preset=desktop`). Raw reports and summary in `qa/lighthouse-v2/`:

| Page | Mobile perf | Mobile LCP | Desktop perf | A11y / Best / SEO | CLS |
| --- | --- | --- | --- | --- | --- |
| /en | 92 | 3.3 s | 100 | 100 / 100 / 100 | 0 |
| /es | 92 | 3.4 s | 100 | 100 / 100 / 100 | 0 |
| /en/shop | 94 | 3.0 s | 100 | 100 / 100 / 100 | 0 |
| /en/product/green-5-gallon-bucket | 95 | 3.0 s | 100 | 100 / 100 / 100 | 0 |
| /en/wholesale | 96 | 2.7 s | 100 | 100 / 100 / 100 | 0 |
| /en/contact | 97 | 2.6 s | 100 | 100 / 100 / 100 | 0 |

  Mobile home runs vary between 87 and 93 from run to run (simulation noise). Simulated mobile LCP stays above 2.5 s; real field data after launch on a CDN is the measure. Fix made while measuring: product cards on the first screen no longer wait for the entrance animation (shop mobile 85 → 94).
- Footer logo: shown without its white box. The transparent logo (`public/img/logo-cutout.*`, `npm run cutouts`) now removes only the paper around the logo; every white part of the logo itself stays white, so it reads the same on the dark footer.
- Screenshots in `qa/screenshots/` are v2.

Sections 1–4 below describe v1.

## 1. Automated tests

Re-run after switching to cut-out product images and the transparent logo (2026-12-07, evening): build OK, unit 6/6, end-to-end 45 pass / 3 skipped, axe 0 violations. Lighthouse was not re-run after that change.

| Suite | Command | Result |
| --- | --- | --- |
| Unit (WhatsApp messages EN/ES, encoding, omitted fields, wholesale, promotion dates) | `npm test` | **6 / 6 pass** |
| End-to-end flows, desktop 1440×900 + mobile (Pixel 7 profile) | `npm run test:e2e` | **45 pass, 3 skipped by design** (desktop-only / mobile-only cases) |
| Stability: flows repeated 8× on both projects | `npx playwright test e2e/flows.spec.ts --repeat-each=8` | **184 / 184 pass** |

What the end-to-end tests verify (`e2e/flows.spec.ts`):

- Home: one `h1`, hero CTAs, every WhatsApp link uses `https://wa.me/12107530404?text=…`.
- **Single purchase via WhatsApp:** variant (Green lid) and quantity (3) land in the message; size, product link and "Request Price via WhatsApp" label when no price; Spanish message omits the Variant line when a product has none.
- **Cart:** two variants of one product stay on separate lines, the same variant merges; a third product; persistence across reload; quantity change; remove; numbered multi-product message with total units; the "request, not a purchase" notice; cart **not** cleared after opening WhatsApp; Escape closes; corrupted localStorage is cleaned (unknown products dropped, negative quantity clamped).
- **Language:** EN → ES keeps the page, `<html lang>` switches, the choice is remembered when visiting `/`.
- **Catalog:** search, no-results state, colour filters, URL updates and survives reload (shareable), mobile filter panel with "Show N results", empty-category state, category with one product.
- **Contact form:** error summary + focus to first invalid field, inline e-mail error on blur, real POST to `/api/contact`; without e-mail credentials the API answers 503 and the UI offers **Try again** and **Send it on WhatsApp instead** with the message pre-filled.
- **Contact API:** rejects invalid input (422), silently drops honeypot submissions.
- **Wholesale form:** validation, then a structured WhatsApp message (business, location, products, quantity).
- **Mobile:** menu drawer, language switch inside it, sticky buy bar on product pages.
- **Links:** every internal link on 6 key pages returns 200; unknown URL returns 404; sitemap and robots return 200.
- **Accessibility:** axe-core (WCAG 2.0/2.1/2.2 A + AA tags) on home, shop, product, wholesale and contact (ES): **0 violations** on desktop and mobile.
- **Console:** every test fails on any browser console error (the one expected 503 from the unconfigured mail API is the only exception).

Bugs found and fixed through testing: a hydration race that could overwrite a saved cart (now storage is written only on user changes), duplicate `id`s in header search and shop filters, a missing `/favicon.ico` (now redirected to the icon), heading order in the filter sidebar, the language link's accessible name not containing its visible text (WCAG 2.5.3).

## 2. Lighthouse 12 (production build, localhost)

Mobile = Lighthouse default (simulated slow 4G, 4× CPU slowdown, Moto G Power viewport). Desktop = `--preset=desktop`.

| Page | Device | Perf | A11y | Best Pr. | SEO | LCP | CLS | TBT |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| /en | mobile | 90 | 100 | 100 | 100 | 3.7 s | 0 | 60 ms |
| /es | mobile | 90 | 100 | 100 | 100 | 3.6 s | 0 | 70 ms |
| /en/shop | mobile | 93 | 100 | 100 | 100 | 3.2 s | 0 | 60 ms |
| /en/product/green-5-gallon-bucket | mobile | 93 | 100 | 100 | 100 | 3.2 s | 0 | 50 ms |
| /en/wholesale | mobile | 95 | 100 | 100 | 100 | 2.9 s | 0 | 60 ms |
| /en/contact | mobile | 95 | 100 | 100 | 100 | 2.9 s | 0 | 110 ms |
| all six pages above | desktop | 100 | 100 | 100 | 100 | 0.6–0.8 s | 0 | 0 ms |

Raw reports: `qa/lighthouse/*.json`, summary `qa/lighthouse-summary.txt`.

**Against the targets:** Performance ≥ 90 ✔ on every page; Accessibility, Best Practices, SEO ≥ 95 ✔ (100 everywhere); CLS ≤ 0.1 ✔; TBT (lab proxy for INP) ≤ 110 ms. **LCP ≤ 2.5 s is met on desktop but not in the simulated mobile run (2.9–3.7 s).** The LCP element is the hero photograph (23 KB AVIF/WebP at 750 px). Lab LCP on throttled mobile is a pessimistic simulation; field data (Chrome UX Report) after launch on a CDN (Vercel/Netlify) is the real measure. Further levers if needed: a smaller hero crop for phones, dropping the text font preload, removing the client-side cart from the first paint.

Optimizations made during QA: font changed from Literata with the optical-size axis (110 KB) to the standard variable file (53 KB); header logo given explicit `sizes` (was requested at 1920 px); the trailer video now loads only near the viewport (was 1.1 MB on load); product payloads to client components reduced to the fields each view needs; hero text animates with CSS only (no JS dependency); first catalog tiles get priority; catalog renders fully on the server (shop CLS 0.63 → 0).

## 3. Design inspection (design-taste-frontend)

`inspect.mjs http://localhost:3100/en --allow violet` (violet allowed because the approved logo is plum):

- **0 FAIL.** Headline 2 lines at 1440/768/390 px; one typeface (Literata 100%); hero media 37% of the first screen; no eyebrows, gradients, glass, rules or shadows at rest.
- 2 WARN, defended: *"Buying for a business?" lopsided* — the left eight columns hold the pallet photograph (the meter does not count the scaled image); *"Talk to Opticlean" empty middle (9,796 px)* — a mis-measurement larger than the page; the section is two adjacent columns under a photo strip.
- `lint.mjs app components`: 0 FAIL (shadows only on floating layers, annotated), 1 WARN (five em dashes in source comments).

### Critique of the last round

| Pass | Note |
| --- | --- |
| First five seconds | "Cleaning that lasts. Freshness you can feel." + "sold by the 5-gallon bucket from San Antonio and ordered on WhatsApp" + the wall of buckets: what it is, where, how to buy. ✔ |
| Idea | The bucket colours are the colour system; the cart is the pallet label. Specific to Opticlean. |
| Hierarchy | One dominant picture per screen; plum for navigation, magenta only on WhatsApp actions. |
| Weakest points | (1) Product tiles now use cut-outs from the phone photos; edges are only as clean as those photos allow, and a 30-minute plain-backdrop shoot would still lift the catalog. (2) Product names are placeholders ("Pink 5-gallon bucket") until Opticlean provides real names. (3) Four of six categories have no photographed products yet. |
| Score (Awwwards-style, self-assessed) | Design 7 · Usability 8 · Creativity 6.5 · Content 5.5 (limited by missing product data) |

## 4. Responsive and manual checks

Screenshots, desktop 1440 and mobile (Pixel 7, 412 px), full page, in `qa/screenshots/`: home EN, home ES, shop, empty category, product, cart drawer, about, wholesale (ES), contact, legal, 404. The inspector additionally captured 1440 / 768 / 390 px in `.taste-skill/inspect/`. Checked visually: no horizontal overflow at 390 px, filters as a panel under 1000 px, stacked sections under 860 px, sticky buy bar on phones with page padding so it never covers content, footer tiles reflowing to two columns and one column.

Not checked with real devices: 320 px, 430 px, 1024 px, 1920 px were not captured individually (layouts are fluid between the captured widths; a quick device pass before launch is recommended). WhatsApp deep-link behaviour was verified by URL and new-tab opening, not on a phone with WhatsApp installed: do the phone test in `DEPLOYMENT.md` → "After going live".

## 5. Security checks

- Response headers on every route: CSP, HSTS, X-Frame-Options DENY, nosniff, Referrer-Policy, Permissions-Policy (`next.config.ts`).
- Contact API: server-side validation and length limits, control-character stripping, HTML-escaped e-mail body, honeypot, minimum fill time, per-IP rate limit (in-memory; see note in code), secrets only in server env vars.
- No payment data collected anywhere; wholesale form is not stored; analytics never receive form contents and load only after consent.
- `npm install` reported **0 vulnerabilities** (npm audit, 2026-12-07).

## 6. Known limits

- E-mail sending is wired but untested against a live Resend account (no credentials). The failure path is tested.
- GTM/GA4 events are emitted to `dataLayer` (verified in code paths exercised by tests) but no GTM container exists yet.
- The in-memory rate limiter resets per serverless instance.
- Opening hours, address, product names and prices await confirmation (`PENDING-DATA.md`).
