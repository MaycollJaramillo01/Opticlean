"use client";
import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import Link from "next/link";
import type { Category, ListItem } from "@/lib/catalog.ts";
import type { Dict, Locale } from "@/lib/i18n.ts";
import { fmt } from "@/lib/i18n.ts";
import { waLink } from "@/lib/whatsapp.ts";
import { track } from "@/lib/analytics.ts";
import { useDrawer } from "./Cart.tsx";
import { ProductCard } from "./HomeParts.tsx";
import { IconClose, IconFilter, IconSearch, IconWhatsApp } from "./Icons.tsx";

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const listParam = (v: string | null) => (v ? v.split(",").filter(Boolean) : []);

export function ShopBrowser({ products, categories, category, dict, lang }: {
  products: ListItem[]; categories: Category[]; category: string | null; dict: Dict; lang: Locale;
}) {
  const t = dict.shop;
  const [q, setQ] = useState("");
  const [colors, setColors] = useState<string[]>([]);
  const [sort, setSort] = useState("featured");
  const [ready, setReady] = useState(false);
  // Read shared filters from the URL once mounted, so the server can render the full grid.
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setQ(params.get("q") ?? ""); setColors(listParam(params.get("color"))); setSort(params.get("sort") ?? "featured");
    setReady(true);
  }, []);
  const [panel, setPanel] = useState(false);
  const closePanel = useCallback(() => setPanel(false), []);
  const ref = useRef<HTMLDivElement>(null);
  useDrawer(panel, closePanel, ref);

  // Keep the URL shareable without reloading the page.
  useEffect(() => {
    if (!ready) return;
    const u = new URL(location.href);
    const set = (k: string, v: string) => (v ? u.searchParams.set(k, v) : u.searchParams.delete(k));
    set("q", q.trim()); set("color", colors.join(",")); set("sort", sort === "featured" ? "" : sort);
    history.replaceState(null, "", u);
  }, [q, colors, sort, ready]);

  const inScope = category ? products.filter((p) => p.category === category) : products;
  const colorOptions = useMemo(() => {
    const seen = new Map<string, string>();
    for (const p of inScope) if (p.colorLabel) seen.set(p.color, p.colorLabel);
    return [...seen];
  }, [inScope]);

  const results = useMemo(() => {
    const words = norm(q).split(/\s+/).filter(Boolean);
    const list = inScope.filter((p) => {
      const hay = norm(p.search);
      return words.every((w) => hay.includes(w)) && (!colors.length || colors.includes(p.color));
    });
    if (sort === "name") list.sort((a, b) => a.name.localeCompare(b.name, lang));
    return list;
  }, [inScope, q, colors, sort, lang]);

  useEffect(() => {
    track("view_item_list", { item_list_id: category ?? "all", items: results.length });
  }, [category]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = (c: string) => setColors((cs) => (cs.includes(c) ? cs.filter((x) => x !== c) : [...cs, c]));
  const clear = () => { setQ(""); setColors([]); setSort("featured"); };
  const count = results.length === 1 ? t.resultsOne : fmt(t.results, { n: results.length });

  const filters = (id: string) => (
    <>
      <nav aria-label={dict.common.category} className="filters__group">
        <h2 className="filters__title">{dict.common.category}</h2>
        <ul>
          <li><Link href={`/${lang}/shop`} aria-current={!category ? "page" : undefined} onClick={closePanel}>{t.allCategories}</Link></li>
          {categories.map((c) => (
            <li key={c.slug}>
              <Link href={`/${lang}/shop/${c.slug}`} aria-current={category === c.slug ? "page" : undefined} onClick={closePanel}>{c.name[lang]}</Link>
            </li>
          ))}
        </ul>
      </nav>
      {colorOptions.length > 0 && (
        <fieldset className="filters__group">
          <legend className="filters__title">{t.colorFilter}</legend>
          {colorOptions.map(([c, label]) => (
            <label key={c} className="check">
              <input type="checkbox" checked={colors.includes(c)} onChange={() => toggle(c)} />
              <span className={`check__dot f-${c}`} aria-hidden="true" /> {label}
            </label>
          ))}
        </fieldset>
      )}
      <div className="filters__group field">
        <label htmlFor={`sort-${id}`}>{t.sort}</label>
        <select id={`sort-${id}`} value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="featured">{t.sortFeatured}</option>
          <option value="name">{t.sortName}</option>
        </select>
      </div>
      {(q || colors.length > 0 || sort !== "featured") && <button type="button" className="text-btn" onClick={clear}>{t.clear}</button>}
    </>
  );

  return (
    <div className="shop">
      <aside className="shop__side" aria-label={t.filters}>{filters("side")}</aside>
      <div className="shop__main">
        <div className="shop__bar">
          <div className="shop__search">
            <label htmlFor="shop-q" className="sr-only">{t.searchLabel}</label>
            <IconSearch />
            <input id="shop-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={dict.header.searchPlaceholder} />
          </div>
          <button type="button" className="btn btn--quiet shop__filter-btn" onClick={() => setPanel(true)} aria-expanded={panel} aria-controls="filters-panel">
            <IconFilter /> {t.filters}{colors.length ? ` (${colors.length})` : ""}
          </button>
          <p className="small muted" role="status" aria-live="polite">{count}</p>
        </div>

        {results.length === 0 ? (
          <div className="shop__empty">
            <h2 className="lead">{category && !inScope.length ? categories.find((c) => c.slug === category)?.name[lang] : t.emptyTitle}</h2>
            <p>{category && !inScope.length ? t.categoryEmpty : t.emptyText}</p>
            <a className="btn btn--accent" href={waLink(`${dict.wa.generic}${q ? `\n${q}` : ""}`)} target="_blank" rel="noopener noreferrer"
              onClick={() => track("whatsapp_click", { location: "shop_empty", request_type: "general" })}>
              <IconWhatsApp /> {t.emptyCta}
            </a>
          </div>
        ) : (
          <ul className="tiles" role="list">
            {results.map((p, i) => <ProductCard key={p.id} p={p} dict={dict} lang={lang} level={2} priority={i < 4} i={i} location={category ? `shop_${category}` : "shop"} />)}
          </ul>
        )}
      </div>

      {panel && <div className="overlay is-open" onClick={closePanel} aria-hidden="true" />}
      <div id="filters-panel" ref={ref} className={`drawer drawer--left${panel ? " is-open" : ""}`} role="dialog" aria-modal="true"
        aria-labelledby="filters-title" aria-hidden={!panel} inert={!panel}>
        <div className="drawer__head">
          <h2 id="filters-title" className="drawer__title">{t.filters}</h2>
          <button type="button" className="icon-btn" onClick={closePanel} aria-label={dict.header.close}><IconClose /></button>
        </div>
        <div className="drawer__body filters">{filters("panel")}</div>
        <div className="drawer__foot">
          <button type="button" className="btn btn--primary btn--block" onClick={closePanel}>{fmt(t.showResults, { n: results.length })}</button>
        </div>
      </div>
    </div>
  );
}
