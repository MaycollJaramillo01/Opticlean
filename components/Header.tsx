"use client";
import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import type { Dict, Locale } from "@/lib/i18n.ts";
import { otherLocale } from "@/lib/i18n.ts";
import { waLink } from "@/lib/whatsapp.ts";
import { track } from "@/lib/analytics.ts";
import { CartButton, useDrawer } from "./Cart.tsx";
import { IconClose, IconMenu, IconSearch, IconWhatsApp } from "./Icons.tsx";

export function Header({ dict, lang }: { dict: Dict; lang: Locale }) {
  const path = usePathname() ?? `/${lang}`;
  const [menu, setMenu] = useState(false);
  const close = useCallback(() => setMenu(false), []);
  const ref = useRef<HTMLDivElement>(null);
  useDrawer(menu, close, ref);

  const other = otherLocale(lang);
  const switchHref = path.replace(new RegExp(`^/${lang}(?=/|$)`), `/${other}`);
  const links = [
    [`/${lang}`, dict.nav.home],
    [`/${lang}/shop`, dict.nav.shop],
    [`/${lang}/about`, dict.nav.about],
    [`/${lang}/wholesale`, dict.nav.wholesale],
    [`/${lang}/contact`, dict.nav.contact],
  ] as const;
  const current = (href: string) => (href === `/${lang}` ? path === href : path.startsWith(href)) ? "page" : undefined;
  const onSwitch = () => {
    document.cookie = `lang=${other}; path=/; max-age=31536000; samesite=lax`;
    track("language_switch", { from: lang, to: other });
  };
  const search = (id: string) => (
    <form action={`/${lang}/shop`} role="search">
      <label htmlFor={id} className="sr-only">{dict.header.search}</label>
      <input id={id} name="q" type="search" placeholder={dict.header.searchPlaceholder} />
    </form>
  );

  return (
    <header className="header">
      <div className="wrap header__bar">
        <button type="button" className="icon-btn only-mobile" onClick={() => setMenu(true)} aria-label={dict.header.menu} aria-expanded={menu} aria-controls="mobile-nav">
          <IconMenu />
        </button>
        <Link href={`/${lang}`} className="header__logo" aria-label="Opticlean — home">
          <Image src="/img/logo-cutout.webp" alt="Opticlean" width={800} height={253} sizes="(max-width: 480px) 120px, 152px" priority />
        </Link>
        <nav className="header__nav" aria-label="Main">
          {links.map(([href, label]) => <Link key={href} href={href} aria-current={current(href)}>{label}</Link>)}
        </nav>
        <div className="header__tools">
          <div className="header__search">{search("q-desktop")}<span className="icon-btn" aria-hidden="true"><IconSearch /></span></div>
          <Link className="lang-link" href={switchHref} hrefLang={other} lang={other} onClick={onSwitch} aria-label={`${other.toUpperCase()} · ${dict.header.switchLang}`}>
            {other.toUpperCase()}
          </Link>
          <a
            className="btn btn--accent header__wa" href={waLink(dict.wa.generic)} target="_blank" rel="noopener noreferrer"
            onClick={() => track("whatsapp_click", { location: "header", request_type: "general" })}
          >
            <IconWhatsApp /> {dict.header.whatsapp}<span className="sr-only"> +1 210-753-0404</span>
          </a>
          <a
            className="icon-btn only-mobile" href={waLink(dict.wa.generic)} target="_blank" rel="noopener noreferrer" aria-label={`${dict.header.whatsapp} +1 210-753-0404`}
            onClick={() => track("whatsapp_click", { location: "header", request_type: "general" })}
          >
            <IconWhatsApp />
          </a>
          <CartButton label={dict.header.cart} />
        </div>
      </div>

      {menu && <div className="overlay is-open" onClick={close} aria-hidden="true" />}
      <div
        id="mobile-nav" ref={ref} className={`drawer drawer--left${menu ? " is-open" : ""}`}
        role="dialog" aria-modal="true" aria-label={dict.header.menu} aria-hidden={!menu} inert={!menu}
      >
        <div className="drawer__head">
          <Image src="/img/logo-cutout.webp" alt="" width={800} height={253} sizes="128px" style={{ width: "8rem", height: "auto" }} />
          <button type="button" className="icon-btn" onClick={close} aria-label={dict.header.close}><IconClose /></button>
        </div>
        <nav className="drawer__body mobile-nav" aria-label="Mobile">
          {search("q-mobile")}
          {links.map(([href, label]) => <Link key={href} href={href} aria-current={current(href)} onClick={close}>{label}</Link>)}
          <Link href={switchHref} hrefLang={other} lang={other} onClick={() => { onSwitch(); close(); }}>{dict.header.switchLang}</Link>
        </nav>
        <div className="drawer__foot">
          <a className="btn btn--accent btn--block" href={waLink(dict.wa.generic)} target="_blank" rel="noopener noreferrer"
            onClick={() => track("whatsapp_click", { location: "mobile_menu", request_type: "general" })}>
            <IconWhatsApp /> {dict.home.heroSecondary}
          </a>
        </div>
      </div>
    </header>
  );
}
