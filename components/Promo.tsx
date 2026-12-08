"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import type { Dict, Locale } from "@/lib/i18n.ts";
import { waLink } from "@/lib/whatsapp.ts";
import { track } from "@/lib/analytics.ts";
import { activePromotion, type Promo } from "@/lib/promo.ts";
import { useCart } from "./Cart.tsx";
import { IconClose, IconWhatsApp } from "./Icons.tsx";

const SEEN = "opticlean-promo-seen";
const BLOCKED = /\/(contact|wholesale)(\/|$)/; // never interrupt forms

export function PromoPopup({ dict, lang }: { dict: Dict; lang: Locale }) {
  const ref = useRef<HTMLDialogElement>(null);
  const path = usePathname() ?? "";
  const { isOpen: cartOpen } = useCart();
  const [promo, setPromo] = useState<Promo>();
  useEffect(() => setPromo(activePromotion()), []);

  useEffect(() => {
    if (!promo || BLOCKED.test(path) || sessionStorage.getItem(SEEN)) return;
    const t = setTimeout(() => {
      const typing = document.activeElement?.matches("input, textarea, select");
      if (cartOpen || typing || document.querySelector("[aria-modal='true'].is-open") || sessionStorage.getItem(SEEN)) return;
      sessionStorage.setItem(SEEN, promo.id);
      ref.current?.showModal();
    }, 6000);
    return () => clearTimeout(t);
  }, [promo, path, cartOpen]);

  if (!promo) return null;
  const message = `${dict.wa.promoIntro}\n${promo.title[lang]}`;
  return (
    <dialog ref={ref} className="promo" aria-labelledby="promo-title" onClick={(e) => e.target === ref.current && ref.current?.close()}>
      <div className="promo__grid">
        <div className="promo__img"><Image src={promo.image} alt="" width={640} height={640} /></div>
        <div className="promo__body">
          <h2 id="promo-title" className="lead">{promo.title[lang]}</h2>
          <p>{promo.text[lang]}</p>
          <a className="btn btn--accent" href={waLink(message)} target="_blank" rel="noopener noreferrer"
            onClick={() => { track("promotion_click", { promotion_id: promo.id }); ref.current?.close(); }}>
            <IconWhatsApp /> {promo.cta[lang]}
          </a>
          <button type="button" className="text-btn" onClick={() => ref.current?.close()}>{dict.promo.dismiss}</button>
        </div>
      </div>
      <button type="button" className="icon-btn promo__close" onClick={() => ref.current?.close()} aria-label={dict.promo.close}><IconClose /></button>
    </dialog>
  );
}
