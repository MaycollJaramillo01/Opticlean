"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { ListItem } from "@/lib/catalog.ts";
import type { Dict, Locale } from "@/lib/i18n.ts";
import { productMessage, waLink } from "@/lib/whatsapp.ts";
import { track } from "@/lib/analytics.ts";
import { site } from "@/content/site.ts";
import { QuickAdd } from "./Purchase.tsx";
import { IconArrow, IconCheck, IconWhatsApp } from "./Icons.tsx";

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

/** Deep ground for each bucket colour; the pump reads as the brand plum. */
const ground = (p: ListItem) => (p.id.includes("pump") ? "var(--plum)" : `var(--deep-${p.color})`);

/**
 * The hero: the bucket line-up on a shallow arc. The bucket in front is the one you order;
 * drag, swipe, click a sibling or use the arrow keys to bring another forward. The ground takes its colour.
 * Without script the line-up still shows, centred on the starting bucket, and every button works as a link target.
 */
export function HeroLineup({ items, dict, lang, start }: { items: ListItem[]; dict: Dict; lang: Locale; start: number }) {
  const h = dict.home;
  const [active, setActive] = useState(start);
  const [drag, setDrag] = useState(0); // px dragged, while the pointer is down
  const stage = useRef<HTMLDivElement>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const down = useRef<{ x: number; step: number; moved: boolean } | null>(null);
  const justDragged = useRef(false);
  const p = items[active];

  const go = (i: number, focus = false) => {
    const n = Math.max(0, Math.min(items.length - 1, i));
    setActive(n);
    if (focus) buttons.current[n]?.focus({ preventScroll: true });
  };
  useEffect(() => { track("view_item_list", { item_list_id: "home_lineup", items: items.length }); }, [items.length]);

  const stepPx = () => parseFloat(getComputedStyle(stage.current!).getPropertyValue("--step")) || 220;
  const onDown = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    down.current = { x: e.clientX, step: stepPx(), moved: false };
  };
  const onMove = (e: React.PointerEvent) => {
    const d = down.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 6) { d.moved = true; stage.current?.setPointerCapture(e.pointerId); }
    if (d.moved) setDrag(dx);
  };
  const onUp = () => {
    const d = down.current;
    down.current = null;
    if (d?.moved) {
      go(Math.round(active - drag / d.step)); setDrag(0);
      justDragged.current = true; setTimeout(() => { justDragged.current = false; }, 0);
    }
  };
  const pos = active - (drag && down.current ? drag / down.current.step : 0);

  return (
    <section className="hero" style={{ "--hero-ground": ground(p) } as React.CSSProperties} aria-labelledby="hero-title">
      <div className="wrap hero__grid">
        <div className="hero__text">
          <h1 id="hero-title" className="hero__title enter">{h.heroTitle}</h1>
          <p className="hero__lead enter" style={{ "--i": 1 } as React.CSSProperties}>{h.heroText}</p>
          <div className="hero__pick enter" style={{ "--i": 2 } as React.CSSProperties}>
            <p className="hero__name" aria-live="polite"><span key={p.id} className="t-swap">{p.name}</span></p>
            <p className="hero__fact">{[p.size, priceLabel(p, dict)].filter(Boolean).join(" · ")}</p>
            <div className="hero__actions">
              <a className="btn btn--white" href={waLink(messageFor(p, dict, lang))} target="_blank" rel="noopener noreferrer"
                onClick={() => track("whatsapp_click", { location: "hero", item_id: p.id, item_category: p.category, quantity: 1, request_type: "price" })}>
                <IconWhatsApp /> {dict.common.requestPriceWhatsapp}
              </a>
              <QuickAdd productId={p.id} variantId={p.variantId} label={dict.common.addToCart} name={p.name} className="btn btn--ghost" />
            </div>
            <Link className="hero__all" href={`/${lang}/shop`}>{h.heroPrimary} <IconArrow /></Link>
          </div>
        </div>

        <div
          ref={stage} className={`lineup${drag ? " is-dragging" : ""}`} role="group" aria-label={h.lineupLabel}
          onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") { e.preventDefault(); go(active - 1, true); }
            if (e.key === "ArrowRight") { e.preventDefault(); go(active + 1, true); }
          }}
        >
          {items.map((it, i) => {
            const k = i - pos, a = Math.abs(k);
            const style = {
              "--k": k, "--a": a, "--s": Math.pow(0.72, a), "--b": Math.max(0.45, 1 - 0.2 * a), zIndex: 20 - Math.round(a * 2),
            } as React.CSSProperties;
            return (
              <button
                key={it.id} ref={(el) => { buttons.current[i] = el; }} type="button" className="lineup__item" style={style}
                aria-label={it.name} aria-pressed={i === active} tabIndex={i === active ? 0 : -1}
                onClick={() => { if (!justDragged.current) go(i); }}
              >
                <Image src={it.image} alt="" width={1000} height={1100} draggable={false}
                  sizes="(max-width: 860px) 60vw, 26vw" priority={Math.abs(i - start) <= 1} />
              </button>
            );
          })}
        </div>
      </div>
      <div className="hero__band">
        <ul className="wrap hero__facts" role="list">
          {h.heroFacts.map((f) => <li key={f}><IconCheck /> {f}</li>)}
        </ul>
      </div>
    </section>
  );
}
