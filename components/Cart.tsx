"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { CartCatalogItem } from "@/lib/catalog.ts";
import type { Dict, Locale } from "@/lib/i18n.ts";
import { cartMessage, waLink } from "@/lib/whatsapp.ts";
import { track } from "@/lib/analytics.ts";
import { IconClose, IconMinus, IconPlus, IconWhatsApp } from "./Icons.tsx";

type Line = { productId: string; variantId: string; qty: number };
type Ctx = {
  lines: Line[];
  count: number;
  add: (productId: string, variantId: string, qty: number) => void;
  open: () => void;
  isOpen: boolean;
};
const CartContext = createContext<Ctx | null>(null);
export const useCart = () => {
  const c = useContext(CartContext);
  if (!c) throw new Error("useCart outside CartProvider");
  return c;
};

const KEY = "opticlean-cart-v1";
const MAX = 999;
const clampQty = (n: number) => Math.min(MAX, Math.max(1, Math.round(Number.isFinite(n) ? n : 1)));

/** Read saved lines and drop anything the catalog no longer has; merge duplicates of the same variant. */
function load(catalog: CartCatalogItem[]): Line[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    if (!Array.isArray(raw)) return [];
    const merged = new Map<string, Line>();
    for (const l of raw) {
      const p = catalog.find((c) => c.id === l?.productId);
      if (!p || !p.variants.some((v) => v.id === l?.variantId)) continue;
      const k = `${l.productId}:${l.variantId}`;
      merged.set(k, { productId: l.productId, variantId: l.variantId, qty: clampQty((merged.get(k)?.qty ?? 0) + Number(l.qty)) });
    }
    return [...merged.values()];
  } catch {
    return [];
  }
}

export function CartProvider({ catalog, dict, lang, children }: { catalog: CartCatalogItem[]; dict: Dict; lang: Locale; children: React.ReactNode }) {
  const [lines, setLines] = useState<Line[]>([]);
  // Storage is written only when the visitor changes the cart, never on load, so a render can't overwrite a saved cart.
  const update = useCallback((fn: (ls: Line[]) => Line[]) => {
    setLines((ls) => {
      const next = fn(ls);
      localStorage.setItem(KEY, JSON.stringify(next));
      return next;
    });
  }, []);
  const [isOpen, setOpen] = useState(false);
  const [toast, setToast] = useState(false);
  const [bump, setBump] = useState(0);

  useEffect(() => {
    setLines(load(catalog));
    const sync = (e: StorageEvent) => e.key === KEY && setLines(load(catalog));
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [catalog]);

  const add = useCallback((productId: string, variantId: string, qty: number) => {
    update((ls) => {
      const i = ls.findIndex((l) => l.productId === productId && l.variantId === variantId);
      if (i === -1) return [...ls, { productId, variantId, qty: clampQty(qty) }];
      return ls.map((l, j) => (j === i ? { ...l, qty: clampQty(l.qty + qty) } : l));
    });
    setBump((b) => b + 1);
    setToast(true);
    track("add_to_cart", { item_id: productId, item_variant: variantId, quantity: qty });
  }, [update]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(false), 5000);
    return () => clearTimeout(t);
  }, [toast, bump]);

  const count = lines.reduce((n, l) => n + l.qty, 0);
  const open = useCallback(() => {
    setOpen(true);
    setToast(false);
    track("view_cart");
  }, []);
  const value = useMemo(() => ({ lines, count, add, open, isOpen }), [lines, count, add, open, isOpen]);

  return (
    <CartContext.Provider value={value}>
      {children}
      <CartDrawer
        lines={lines} update={update} catalog={catalog} dict={dict} lang={lang}
        isOpen={isOpen} close={() => setOpen(false)}
      />
      <div className={`toast t-toast${toast ? " is-on is-open" : ""}`} role="status" aria-live="polite">
        {toast && (
          <>
            <span>{dict.common.added}</span>
            <button type="button" onClick={open}>{dict.common.viewCart}</button>
          </>
        )}
      </div>
    </CartContext.Provider>
  );
}

export function CartButton({ label }: { label: string }) {
  const { count, open } = useCart();
  const [bumpKey, setBumpKey] = useState(0);
  const prev = useRef(count);
  useEffect(() => {
    if (count > prev.current) setBumpKey((k) => k + 1);
    prev.current = count;
  }, [count]);
  return (
    <button type="button" className="icon-btn" onClick={open} aria-label={`${label} (${count})`} aria-haspopup="dialog">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 7h14l-1.3 9.1a2 2 0 0 1-2 1.7H8.3a2 2 0 0 1-2-1.7L5 7Z" /><path d="M9 7V5a3 3 0 0 1 6 0v2" /></svg>
      {count > 0 && <span key={bumpKey} className={`badge${bumpKey ? " is-bump" : ""}`}>{count}</span>}
    </button>
  );
}

/** Focus trap + Escape + scroll lock shared by every drawer. */
export function useDrawer(isOpen: boolean, close: () => void, ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!isOpen) return;
    const el = ref.current;
    const before = document.activeElement as HTMLElement | null;
    document.documentElement.style.overflow = "hidden";
    const focusables = () => [...(el?.querySelectorAll<HTMLElement>("a[href],button:not([disabled]),input,select,textarea,summary,[tabindex='0']") ?? [])];
    requestAnimationFrame(() => focusables()[0]?.focus());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key !== "Tab") return;
      const f = focusables();
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      document.removeEventListener("keydown", onKey);
      before?.focus();
    };
  }, [isOpen, close, ref]);
}

function CartDrawer({ lines, update, catalog, dict, lang, isOpen, close }: {
  lines: Line[]; update: (fn: (ls: Line[]) => Line[]) => void; catalog: CartCatalogItem[];
  dict: Dict; lang: Locale; isOpen: boolean; close: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const t = dict.cart;
  useDrawer(isOpen, close, ref);

  const rows = lines.flatMap((l) => {
    const p = catalog.find((c) => c.id === l.productId);
    const v = p?.variants.find((x) => x.id === l.variantId);
    return p && v ? [{ l, p, v, price: v.price ?? p.price }] : [];
  });
  const units = rows.reduce((n, r) => n + r.l.qty, 0);
  const allPriced = rows.length > 0 && rows.every((r) => r.price != null);
  const subtotal = rows.reduce((n, r) => n + (r.price ?? 0) * r.l.qty, 0);
  const message = cartMessage(dict.wa, rows.map((r) => ({ name: r.p.name, size: r.v.size, variant: r.v.label, quantity: r.l.qty })));

  const setQty = (r: Line, qty: number) => update((ls) => ls.map((x) => (x === r ? { ...x, qty: clampQty(qty) } : x)));
  const remove = (r: Line) => {
    update((ls) => ls.filter((x) => x !== r));
    track("remove_from_cart", { item_id: r.productId, item_variant: r.variantId, quantity: r.qty });
  };

  return (
    <>
      {isOpen && <div className="overlay is-open" onClick={close} aria-hidden="true" />}
      <div
        ref={ref} className={`drawer drawer--right${isOpen ? " is-open" : ""}`}
        role="dialog" aria-modal="true" aria-labelledby="cart-title" aria-hidden={!isOpen} inert={!isOpen}
      >
        <div className="drawer__head">
          <h2 id="cart-title" className="drawer__title">{t.title}</h2>
          <button type="button" className="icon-btn" onClick={close} aria-label={dict.header.close}><IconClose /></button>
        </div>
        <div className="drawer__body">
          {rows.length === 0 ? (
            <div className="stack">
              <p>{t.empty}</p>
              <Link className="btn btn--primary" href={`/${lang}/shop`} onClick={close}>{t.emptyCta}</Link>
            </div>
          ) : (
            <>
              <ul style={{ listStyle: "none" }}>
                {rows.map(({ l, p, v, price }) => (
                  <li key={`${l.productId}:${l.variantId}`} className="cart-line">
                    <div className={`cart-line__img f-${p.color}`}>
                      <Image src={p.image} alt="" width={144} height={180} />
                    </div>
                    <div>
                      <Link className="cart-line__name" href={`/${lang}/product/${p.slug}`} onClick={close}>{p.name}</Link>
                      <p className="cart-line__meta">{[v.size, v.label].filter(Boolean).join(" · ")}</p>
                      <p className="cart-line__meta">{price != null ? new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(price) : dict.common.requestPrice}</p>
                      <div className="cart-line__row">
                        <Qty value={l.qty} onChange={(n) => setQty(l, n)} dict={dict} name={p.name} />
                        <button type="button" className="text-btn" onClick={() => remove(l)}>{t.remove}<span className="sr-only"> {p.name}</span></button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="pallet-label" aria-label={t.labelTitle}>
                <p className="pallet-label__brand">OPTICLEAN, LLC · San Antonio, TX</p>
                <p className="pallet-label__title">{t.labelTitle}</p>
                <p><span className="pallet-label__units">{units}</span> {t.units.toLowerCase()}</p>
                <p className="small muted" style={{ marginTop: "var(--s1)" }}>
                  {allPriced ? `${t.subtotal}: ${new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(subtotal)}` : t.noPrices}
                </p>
                <details>
                  <summary>{t.preview}</summary>
                  <pre>{message}</pre>
                </details>
              </div>
              <p className="small muted" style={{ marginTop: "var(--s2)" }}>{t.note}</p>
              <button type="button" className="text-btn" onClick={() => update(() => [])}>{t.clear}</button>
            </>
          )}
        </div>
        {rows.length > 0 && (
          <div className="drawer__foot stack">
            <a
              className="btn btn--accent btn--block" href={waLink(message)} target="_blank" rel="noopener noreferrer"
              onClick={() => track("whatsapp_order_request", { location: "cart", items: rows.length, quantity: units, request_type: "cart" })}
            >
              <IconWhatsApp /> {t.send}
            </a>
            <p className="small muted" style={{ textAlign: "center" }}>{dict.common.opensWhatsapp} {t.sentHint}</p>
            <button type="button" className="btn btn--quiet btn--block" onClick={close}>{t.keep}</button>
          </div>
        )}
      </div>
    </>
  );
}

export function Qty({ value, onChange, dict, name }: { value: number; onChange: (n: number) => void; dict: Dict; name: string }) {
  return (
    <div className="qty" role="group" aria-label={`${dict.common.quantity}: ${name}`}>
      <button type="button" onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label={dict.common.decrease}><IconMinus /></button>
      <input
        type="number" inputMode="numeric" min={1} max={MAX} value={value} aria-label={dict.common.quantity}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      <button type="button" onClick={() => onChange(value + 1)} aria-label={dict.common.increase}><IconPlus /></button>
    </div>
  );
}

