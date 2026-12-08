# Opticlean design system (v2, store redesign, 2026-12-07)

v1 (editorial "specimen catalogue", pastel fields) was rejected by the owner. v2 is a **clear commercial store**: products up front, big round buttons, ordering on WhatsApp in one tap.

Skills used: design-taste-frontend (direction "The object, large", seed 561247627, hero "Line-up on an arc"), ux-designer, transitions-dev, seo. No Astryx.

**The idea:** the bucket colours are the store. The hero is the bucket line-up: the bucket in front is the one you order, and the whole hero takes that bucket's deep colour.

**The live thing:** the hero line-up. Drag, swipe, click a bucket or use the arrow keys; the name, the "Request price via WhatsApp" message and "Add to Cart" follow the bucket in front (`components/HomeParts.tsx` → `HeroLineup`). Without script it still shows, centred on pink.

Deliberate departures from the dealt sheet, for the owner's "clear store" brief:
- Scroll scenes (pinned statements, postcard footer) were dropped; sections are plain store sections.
- The "drag row" of photos became justified gallery rows: rows cut at the screen edge read as clipped.
- Typeface: Plus Jakarta Sans (Google, self-hosted by `next/font`) instead of General Sans (Fontshare only), so no third-party font host at runtime.
- The product grid is a grid of cards: in a shop the repeated card is the content, not ornament.
- Brand plum/violet kept: the inspector runs with `--allow violet`.

## Colour tokens (`app/globals.css`)

| Token | Value | Role |
| --- | --- | --- |
| `--plum` / `--plum-deep` | `#5a085a` / `#430946` | Brand. Primary buttons (Add to Cart), current nav, prices, wholesale band |
| `--accent` / `--accent-press` | `#c8006e` / `#a8005c` | Every WhatsApp action. White on it 5.7:1 |
| `--ground` | `#ffffff` | Page |
| `--surface` / `--surface-2` | `#f4f2f5` / `#e8e3eb` | Product image fields, bands, inputs, quiet buttons |
| `--ink` / `--muted` | `#1c0d21` / `#5b4b60` | Text / secondary text (8.3:1) |
| `--deep-pink` `--deep-sky` `--deep-lilac` `--deep-green` `--deep-orange` | `#8a1c50` `#0b4a74` `#4d2a78` `#1b5a2e` `#8c3a0e` | Hero ground per bucket (white text ≥ 7:1). The pump uses plum |
| `--f-*` | light tints | Colour-filter dots only |

Rules: white store, one tone step for surfaces, no lines, no gradients, no shadows at rest (only drawer, toast, dialog, consent).

## Type

One family, Plus Jakarta Sans, five sizes: small 14–15, body 17–19, lead 20–26, head 32–56, display 38–68px. Headings 800, tracking −0.025 to −0.035em.

## Components

- **Buttons:** one shape (pill), 56px tall (48px small). Primary plum, accent magenta for WhatsApp, white / ghost on dark grounds, quiet grey.
- **Product card** (`ProductCard`): square grey field with the cut-out packshot, name, size, price line, Add to Cart + WhatsApp icon button. On phones the WhatsApp button sits on the picture's corner.
- **Product page:** picture left, buy box right (title, summary, variants, price, quantity, both buttons, three reassurances). On phones the title comes first and a buy bar appears only while the main buttons are off screen.
- **Footer:** ink ground, slogan, the logo without a box (`logo-cutout`: only the paper around it is transparent, its own white parts stay), link columns, address.

## Motion (transitions.dev tokens)

Entrances: parts of each section rise 24px with opacity, staggered 80ms. Hero line-up 450ms smooth-out. Toast (transitions.dev 22), cart badge bounce (03), hero name text swap soft (34). All under `prefers-reduced-motion`.
