# Pending data — to confirm with Opticlean before launch

Everything below is either missing, inconsistent between sources, or owner-provided but not verifiable publicly. The site is built so each item is a one-line change (file named in each row).

## Business data

| # | Item | What we have | Issue | Where to change |
| --- | --- | --- | --- | --- |
| 1 | **Opening hours** | "Monday to Saturday, 9 p.m. to 6 p.m." | Times are inconsistent (9 p.m. → 6 p.m.). The site shows only "Monday to Saturday" + "message us for today's hours". Hours are left out of the structured data. | `content/site.ts` → `hours` (then add `openingHours` in `lib/seo.tsx`) |
| 2 | **Address** | 513 Pleasanton Rd, San Antonio, TX 78214 | Public listings (MapQuest, Facebook, Booksy) show a hair salon (Nery/Nerik Hair Salon) at this address. A product photo shows a building numbered **805**. Confirm the address customers should visit or that appears on Google Business Profile, and whether it is pickup, office or warehouse. | `content/site.ts` → `address`, `mapsUrl` |
| 3 | **Public sales e-mail** | armandonbc6@gmail.com | Owner-provided; not found on any public channel. Confirm it is the address to publish, or create one on the domain (e.g. ventas@theopticlean.com). | `content/site.ts` → `email` |
| 4 | **Website domain** | theopticlean.com | The domain **did not resolve** (DNS "not found") on 2026-12-07. Instagram links to it. Confirm registration and who controls DNS. | `NEXT_PUBLIC_SITE_URL` |
| 5 | **Years of experience** | 6 years (owner) | The Facebook page appears to be recent (2024-era ID). Fine if it refers to the owner's experience; confirm wording "Six years selling cleaning supplies". | `content/i18n/*.ts` → `benefitsYears` |
| 6 | **Shipping coverage** | TX, CA, AZ, NM, LA, FL, GA (owner) | Shown as "confirmed order by order", not as guaranteed coverage. Confirm states, carriers, minimums, and whether there is local delivery in San Antonio. | `content/site.ts` → `shippingStates`, `content/legal.ts` → `shipping` |
| 7 | Payment methods | Bank transfer, card, Zelle, check, cash (owner) | Published as given. Confirm card brands and any surcharges. | `content/site.ts` |
| 8 | Free quotes, bilingual service | Owner | Published as given. | — |
| 9 | Google Business Profile | share.google link | Link redirects through Google search; could not be opened to read hours/address/category. Send the direct Maps URL. | `content/site.ts` → `googleBusinessUrl` |

## Catalog (all products)

The only product information available was 16 WhatsApp photos. No product names, formulas, scents, prices, labels or SDS were provided, and the current website could not be reached. So:

- **Product names:** orange = "Tide 5-gallon bucket" and green = "Gain 5-gallon bucket" (blue lid = Gain regular, green lid = Gain with softener), confirmed by the owner on 2026-12-10. Pink, sky blue and lavender keep descriptive colour names until the owner knows their product names.
- **Every price shows "Request price"** and no `Offer` is published in structured data.
- **Category "Laundry Care" is provisional.** The hand-written labels on pallets suggest laundry products, so the five buckets sit there. The other categories from the brief (Personal Care, Kitchen & Dishwashing, General Surface Cleaning, Air Fresheners) exist but have no photographed products yet; their pages show an honest "ask on WhatsApp" state and are `noindex` until products are added.
- The **pump** is in "Specialized Products"; its compatibility and price are unknown.

For each product please send: commercial name (EN/ES), what it is and its use, scent, sizes sold (only 5 gal confirmed: a pallet label reads "36 – 5 gallon buckets"), price per size (or "quote only"), availability, SKU if any, label photo and **Safety Data Sheet**, and any certifications. Edit `content/products.json` (see `PRODUCT-CATALOG-GUIDE.md`).

### Trademark caution
Some pallet photos carry hand-written names of third-party brands ("Tide Downy", "Gain Oxi", "Downy"). Those photos were **not used** on the site. On 2026-12-10 the owner asked to name the orange and green buckets Tide and Gain: fine if the bucket holds genuine Tide/Gain product; if it is a scent-alike, the brand name should come off. If products are scent-alikes, describe them without the brand names (e.g. "Fresh scent") — confirm with Opticlean how they are sold. One pallet label also shows a customer's name; that photo is not used.

## Photos and video

- The buckets were cut out of the original phone photos (`assets/cutouts/`, `npm run cutouts`) and are shown as transparent packshots on colour tiles, plus a group composition in the hero. Edges come from phone shots on a textured wall; a short session against a plain backdrop (same angle, same light) would give cleaner cut-outs.
- Photos of the team or the storefront (with consent) would strengthen "Meet Opticlean".
- The trailer video is used in "Meet Opticlean". At its start a hand-written third-party brand name is partly visible on a pallet; replace the clip if that is a concern.

## Logo

The approved logo (`logo.jpeg`, 1600×533 JPEG) is used as-is. A vector (SVG/PDF) or transparent PNG would render sharper in the header. The square favicon (`app/icon.png`) is derived from the wordmark's "O" and magenta dot; approve or replace.

## Legal

Drafts in `content/legal.ts` must be reviewed and approved. Each page shows a "Draft" banner and is `noindex` until `approved: true`. The **Return and Refund Policy** needs Opticlean's actual rules.

## Services and accounts (not created; need the owner's access)

| Service | Needed for | Variable |
| --- | --- | --- |
| Resend (or another e-mail API) + verified domain | Contact form e-mails | `RESEND_API_KEY`, `CONTACT_FROM_EMAIL` |
| Google Tag Manager / GA4 | Measuring WhatsApp intent | `NEXT_PUBLIC_GTM_ID` |
| Vercel or Netlify account, domain DNS | Hosting + SSL | see `DEPLOYMENT.md` |
| Google Business Profile, Facebook, Instagram admin access | NAP consistency, links to the site | see `SEO-REPORT.md` |

## Promotions

`content/promotions.json` holds one example that is **inactive**. No promotion is published until Opticlean approves one (image, title, text, dates, CTA). The $700 development package is not a product promotion and appears nowhere on the site.
