# Opticlean LLC — Storefront & WhatsApp Commerce

Bilingual (EN/ES) storefront for Opticlean LLC, San Antonio, TX. Visitors browse the catalog, build an order cart and send it to Opticlean on WhatsApp. There is no payment gateway: Opticlean confirms price, availability, shipping and payment in the conversation.

## What's in it

| Area | Where |
| --- | --- |
| Home (7 sections: hero, categories, featured products, benefits, about, wholesale, contact) | `app/[lang]/page.tsx` |
| Catalog with search, category and colour filters, sort, mobile filter panel, shareable URLs | `app/[lang]/shop/…`, `components/ShopBrowser.tsx` |
| Product template (gallery, variants, quantity, WhatsApp + cart, safety, related, sticky mobile bar) | `app/[lang]/product/[slug]/page.tsx`, `components/Purchase.tsx` |
| Order cart (localStorage, variants kept apart, one WhatsApp message) | `components/Cart.tsx` |
| WhatsApp messages (product, cart, wholesale, promo) — one number, one builder | `lib/whatsapp.ts`, number in `content/site.ts` |
| Contact form → e-mail (Resend) with WhatsApp fallback | `components/Forms.tsx`, `app/api/contact/route.ts` |
| Wholesale form → structured WhatsApp message (nothing stored) | `components/Forms.tsx`, `app/[lang]/wholesale/page.tsx` |
| Seasonal pop-up (off by default) | `content/promotions.json`, `components/Promo.tsx` |
| Translations | `content/i18n/en.ts`, `content/i18n/es.ts` |
| Products / categories | `content/products.json`, `content/categories.json` |
| Business data (phone, email, address, hours, socials) | `content/site.ts` |
| Legal drafts (privacy, terms, shipping, returns) | `content/legal.ts` |
| SEO: metadata, hreflang, canonical, OG, JSON-LD, sitemap, robots | `lib/seo.tsx`, `app/sitemap.ts`, `app/robots.ts` |
| Analytics events (GA4/GTM-ready, consent-gated) | `lib/analytics.ts`, `components/Consent.tsx` |
| Design tokens and styles | `app/globals.css`, `app/sections.css` |

## Stack

Next.js 16 (App Router, static generation for every public page) · React 19 · TypeScript 5.9 · plain CSS with design tokens (no Tailwind: one stylesheet of tokens is less to maintain for this scope) · `next/font` (Literata, self-hosted) · `next/image`. Runtime dependencies: `next`, `react`, `react-dom` only.

## Run it

```powershell
npm install
copy .env.example .env.local   # fill in what you have; everything works without it except e-mail sending
npm run dev                    # http://localhost:3000 (redirects to /en or /es)
```

Production check:

```powershell
npm run build
npm start
```

## Tests

```powershell
npm test            # unit tests: WhatsApp messages, promotion dates (node --test)
npm run test:e2e    # Playwright on the production build, desktop + mobile, uses the installed Edge
```

Results and screenshots: see `QA-REPORT.md` and `qa/screenshots/`.

## Images

Product photos are the client's own (`assets/img/`, from WhatsApp). `npm run images` regenerates the optimized WebP files in `public/img/` (crops, sizes, the favicon and the video poster). `next/image` then serves AVIF/WebP at the right size.

## Documents

- `DESIGN-SYSTEM.md` — art direction, tokens, components, motion
- `PRODUCT-CATALOG-GUIDE.md` — add or edit products, categories, promotions
- `DEPLOYMENT.md` — Vercel/Netlify, environment variables, e-mail, domain, analytics
- `SEO-REPORT.md` — what is implemented and what to do next (Google Business Profile, Facebook, Instagram)
- `QA-REPORT.md` — tests run, Lighthouse, accessibility, known limits
- `RESEARCH.md` — audit of current channels and competitive analysis
- `PENDING-DATA.md` — everything the owner must confirm before launch
