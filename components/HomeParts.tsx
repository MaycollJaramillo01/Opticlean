"use client";
import Link from "next/link";
import Image from "next/image";
import type { ListItem } from "@/lib/catalog.ts";
import type { Dict, Locale } from "@/lib/i18n.ts";
import { productMessage, waLink } from "@/lib/whatsapp.ts";
import { track } from "@/lib/analytics.ts";
import { site } from "@/content/site.ts";
import { QuickAdd } from "./Purchase.tsx";
import { IconWhatsApp } from "./Icons.tsx";

const priceLabel = (p: ListItem, dict: Dict) => (p.price != null ? `$${p.price.toFixed(2)}` : dict.common.requestPrice);
const messageFor = (p: ListItem, dict: Dict, lang: Locale) =>
  productMessage(dict.wa, { name: p.name, size: p.size, variant: p.variantLabels[0], quantity: 1 }, `${site.url}/${lang}/product/${p.slug}`);

/** One product in a list: picture, name, size, price, and the two ways to order. Used on home, shop and product pages. */
export function ProductCard({ p, dict, lang, priority = false, level = 3, location, i = 0 }: {
  p: ListItem; dict: Dict; lang: Locale; priority?: boolean; level?: 2 | 3; location: string; i?: number;
}) {
  const H = `h${level}` as const;
  const href = `/${lang}/product/${p.slug}`;
  return (
    <li className="pcard" data-reveal={priority ? undefined : ""} style={{ "--i": i % 3 } as React.CSSProperties}>
      <Link href={href} className="pcard__img" tabIndex={-1} aria-hidden="true">
        <Image src={p.image} alt="" width={1000} height={1100} sizes="(max-width: 700px) 50vw, (max-width: 1100px) 33vw, 25vw" priority={priority} />
      </Link>
      <div className="pcard__body">
        <H className="pcard__name"><Link href={href}>{p.name}</Link></H>
        <p className="pcard__meta">{[p.size, p.variantLabels.join(" / ")].filter(Boolean).join(" · ")}</p>
        <p className="pcard__price">{priceLabel(p, dict)}</p>
        <div className="pcard__actions">
          <QuickAdd productId={p.id} variantId={p.variantId} label={dict.common.addShort} name={p.name} className="btn btn--primary btn--small" />
          <a className="btn btn--accent btn--small btn--icon" href={waLink(messageFor(p, dict, lang))} target="_blank" rel="noopener noreferrer"
            aria-label={`${dict.common.requestPriceWhatsapp}: ${p.name}`}
            onClick={() => track("whatsapp_click", { location, item_id: p.id, item_category: p.category, quantity: 1, request_type: "price" })}>
            <IconWhatsApp />
          </a>
        </div>
      </div>
    </li>
  );
}
