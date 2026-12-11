"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { Product } from "@/lib/catalog.ts";
import type { Dict, Locale } from "@/lib/i18n.ts";
import { productMessage, waLink } from "@/lib/whatsapp.ts";
import { track } from "@/lib/analytics.ts";
import { Qty, useCart } from "./Cart.tsx";
import { IconCheck, IconWhatsApp, IconPlus } from "./Icons.tsx";

/** Gallery + variant + quantity + the two conversion buttons, for one product page. */
export function Purchase({ product: p, dict, lang, url, children }: { product: Product; dict: Dict; lang: Locale; url: string; children?: React.ReactNode }) {
  const [variantId, setVariantId] = useState(p.variants[0].id);
  const [qty, setQty] = useState(1);
  const [img, setImg] = useState(p.variants[0].image);
  const { add } = useCart();
  const v = p.variants.find((x) => x.id === variantId)!;
  const price = v.price ?? p.price;
  const hasPrice = price != null && p.availability !== "ask";

  // The phone buy bar shows only while the main buttons are off screen, and steps aside for the footer.
  const actions = useRef<HTMLDivElement>(null);
  const [bar, setBar] = useState(false);
  useEffect(() => {
    const foot = document.querySelector("footer");
    const seen = new Map<Element, boolean>();
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => seen.set(e.target, e.isIntersecting));
      const a = actions.current;
      setBar(!!a && !seen.get(a) && !(foot && seen.get(foot)));
    });
    if (actions.current) io.observe(actions.current);
    if (foot) io.observe(foot);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    track("view_item", { item_id: p.id, item_category: p.category });
  }, [p.id, p.category]);

  const message = productMessage(dict.wa, { name: p.name[lang], size: v.size?.[lang], variant: v.label?.[lang], quantity: qty }, url);
  const pick = (id: string) => {
    const nv = p.variants.find((x) => x.id === id)!;
    setVariantId(id);
    setImg(nv.image);
  };

  return (
    <div className="pdp">
      <div className="pdp__gallery enter">
        <div className="pdp__main">
          {p.images.map((im, i) => (
            <Image
              key={im.src} src={im.src} alt={im.alt[lang]} width={1000} height={1100} priority={i === 0}
              sizes="(max-width: 900px) 100vw, 50vw" className={i === img ? "is-shown" : ""} aria-hidden={i !== img}
            />
          ))}
        </div>
        {p.images.length > 1 && (
          <div className="pdp__thumbs">
            {p.images.map((im, i) => (
              <button key={im.src} type="button" className="pdp__thumb" aria-pressed={i === img} onClick={() => setImg(i)} aria-label={im.alt[lang]}>
                <Image src={im.src} alt="" width={160} height={176} />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="pdp__buy" id="buy">
        <div className="pdp__head enter" style={{ "--i": 1 } as React.CSSProperties}>{children}</div>
        {p.variants.length > 1 && (
          <fieldset className="swatches">
            <legend>{dict.common.variant}: <strong>{v.label?.[lang]}</strong></legend>
            <div>
              {p.variants.map((x) => (
                <label key={x.id} className="swatch">
                  <input type="radio" name="variant" value={x.id} checked={x.id === variantId} onChange={() => pick(x.id)} />
                  <span>{x.label?.[lang]}</span>
                </label>
              ))}
            </div>
            {p.variantNote && <p className="small muted">{p.variantNote[lang]}</p>}
          </fieldset>
        )}
        {v.size && <p><span className="muted">{dict.common.size}:</span> {v.size[lang]}</p>}
        <p className="pdp__price">{hasPrice ? new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(price!) : dict.common.requestPrice}</p>
        <div className="pdp__qty">
          <span className="small" aria-hidden="true">{dict.common.quantity}</span>
          <Qty value={qty} onChange={(n) => setQty(Math.min(999, Math.max(1, Math.round(n) || 1)))} dict={dict} name={p.name[lang]} />
        </div>
        <div className="pdp__actions" ref={actions}>
          <a
            className="btn btn--accent btn--block" href={waLink(message)} target="_blank" rel="noopener noreferrer"
            onClick={() => track("whatsapp_click", { location: "product", item_id: p.id, item_category: p.category, quantity: qty, request_type: hasPrice ? "buy" : "price" })}
          >
            <IconWhatsApp /> {hasPrice ? dict.common.buyWhatsapp : dict.common.requestPriceWhatsapp}
          </a>
          <button type="button" className="btn btn--quiet btn--block" onClick={() => add(p.id, variantId, qty)}>
            <IconPlus /> {dict.common.addToCart}
          </button>
        </div>
        <p className="small muted">{dict.common.opensWhatsapp}</p>
        <ul className="pdp__trust" role="list">
          {[dict.common.priceNote, dict.common.freeQuotes, dict.common.bilingual].map((t) => <li key={t}><IconCheck /> {t}</li>)}
        </ul>
      </div>

      <div className={`buybar${bar ? " is-shown" : ""}`} aria-label={dict.product.stickyLabel} inert={!bar}>
        <a className="btn btn--accent" href={waLink(message)} target="_blank" rel="noopener noreferrer"
          onClick={() => track("whatsapp_click", { location: "product_sticky", item_id: p.id, quantity: qty, request_type: "price" })}>
          <IconWhatsApp /> {hasPrice ? dict.common.buyWhatsapp : dict.common.requestPriceWhatsapp}
        </a>
        <button type="button" className="btn btn--quiet" onClick={() => add(p.id, variantId, qty)} aria-label={dict.common.addToCart}><IconPlus /></button>
      </div>
    </div>
  );
}

/** Quick add from a list: first variant, one unit. */
export function QuickAdd({ productId, variantId, label, name, className = "btn btn--quiet btn--small" }: { productId: string; variantId: string; label: string; name: string; className?: string }) {
  const { add } = useCart();
  return (
    <button type="button" className={className} onClick={() => add(productId, variantId, 1)}>
      <IconPlus /> {label}<span className="sr-only">: {name}</span>
    </button>
  );
}
