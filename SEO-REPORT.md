# SEO report

No ranking in Google or in AI assistants is promised; this is the groundwork that makes the site eligible and consistent.

## Technical SEO — implemented

| Item | Implementation |
| --- | --- |
| Language URLs | `/en/…` (default) and `/es/…`; `/` redirects by saved choice → browser language → English |
| Titles & descriptions | Unique per page and per language (`content/i18n/*.ts`, product `seo` fields) |
| Canonical + hreflang | Every page: canonical to itself, `en`, `es`, `x-default` (`lib/seo.tsx`) |
| Open Graph / Twitter | Title, description, locale (`en_US`/`es_US`), real photo |
| Sitemap | `/sitemap.xml`: both languages with alternates; excludes empty categories and unapproved legal drafts |
| robots.txt | Allows all, blocks `/api/`, points to the sitemap |
| Breadcrumbs | Visible + `BreadcrumbList` JSON-LD on shop, category, product, about, wholesale, contact |
| Headings | One `h1` per page, sections with `h2`, no skipped levels (Lighthouse SEO 100 and a11y 100) |
| Alt text | Descriptive in both languages; decorative images `alt=""` |
| URLs | Descriptive slugs: `/en/shop/laundry-care`, `/en/product/pink-5-gallon-bucket` |
| 404 | Localized page with links to shop, WhatsApp and home; returns HTTP 404 |
| Redirects | Generic old-site paths in `next.config.ts` (old URL list unknown) |
| noindex | Empty categories, draft legal pages |
| Performance | Static pages, AVIF/WebP, priority hero image, self-hosted font, 0 CLS (see QA-REPORT) |

## Structured data (only real data)

- `WholesaleStore` + `Organization` (name, logo, phone, e-mail, address, area served, languages, payment accepted, Instagram/Facebook `sameAs`). **No opening hours** until confirmed.
- `WebSite` with `SearchAction` to the catalog search.
- `Product` for each product, **without `Offer`** while prices are not confirmed. No `AggregateRating`, no `Review`.
- `FAQPage` on About (questions answered from confirmed facts).

## Local SEO

Keyword hypotheses from the brief, to validate with Search Console data after launch (no keyword-volume tool was used): "cleaning supplies San Antonio", "cleaning products San Antonio TX", "wholesale cleaning supplies Texas", "productos de limpieza San Antonio", "productos de limpieza al por mayor Texas". The site's own wording adds the terms that describe what Opticlean actually sells: **"5-gallon bucket"**, "bulk", "by the pallet", "cubeta de 5 galones", "mayoreo". They appear naturally in titles, H1s and descriptions — no stuffing.

**NAP** (name, address, phone) is identical everywhere on the site, from `content/site.ts`:
Opticlean LLC · 513 Pleasanton Rd, San Antonio, TX 78214 · +1 (210) 753-0404.
⚠ The address conflicts with public listings (see `PENDING-DATA.md` #2). Fix it in one place before launch and make Google Business Profile, Facebook and Instagram match exactly.

## GEO / AEO (answer engines)

- The first screen states what Opticlean is, where, and how to buy, in plain sentences.
- About page: a short definition, "How ordering works" in three steps, and an FAQ with direct answers (what, where, how to buy, payment, wholesale, language).
- The same facts in both languages; products described literally (size, container, what is and isn't confirmed).
- Coverage stated as it really is: San Antonio, other states confirmed per order.

## Google Business Profile, Facebook, Instagram — what to do (requires owner access; nothing was created or changed)

Findings (2026-12-07): Instagram @theopticlean exists (19 followers, bio "High-quality cleaning products at fair prices. Wholesale & retail – starting local, growing fast.", links to theopticlean.com, which did not resolve). Facebook "Opticleanllc" page exists (content not readable without login). The Google Business share link exists but could not be opened directly.

1. **Do not create a new Google Business Profile** — one appears to exist. Claim/verify it, then: exact NAP as above; category "Cleaning products supplier" (primary) + "Wholesaler"; hours once confirmed; website `https://theopticlean.com/en`; add the bucket photos; products section with the same names as the site; Q&A with the FAQ answers; Spanish in the description.
2. **Instagram:** update the bio link once the domain is live (use `?utm_source=instagram&utm_medium=social&utm_campaign=bio`); switch to a Business account with the WhatsApp button; highlight covers in the bucket colours; pin a post that shows the product line.
3. **Facebook:** same NAP, hours, website with UTM (`utm_source=facebook`), WhatsApp button, Shop tab off (orders go through WhatsApp).
4. **WhatsApp Business:** catalog with the same product names; quick replies for price, shipping and wholesale requests (the site's messages arrive pre-structured).

## Analytics events (GA4 via GTM, consent-gated)

`view_item_list`, `view_item`, `add_to_cart`, `remove_from_cart`, `view_cart`, `whatsapp_click`, `whatsapp_order_request`, `wholesale_quote_click`, `contact_form_submit` (reason only), `phone_click`, `language_switch`, `promotion_click`. WhatsApp events carry `location` (CTA position), `item_id`, `item_category`, `quantity`, `request_type`, `language`, and the visit's `utm_*` parameters. A WhatsApp open is **intent**, never counted as a purchase; mark `whatsapp_order_request` and `whatsapp_click` as key events in GA4.
