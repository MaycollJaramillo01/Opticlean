import Link from "next/link";
import Image from "next/image";
import { site } from "@/content/site.ts";
import type { Dict, Locale } from "@/lib/i18n.ts";
import { WaLink, TelLink } from "./WaLink.tsx";
import { IconFacebook, IconInstagram } from "./Icons.tsx";
import { LocalTime } from "./LocalTime.tsx";

export function Footer({ dict, lang }: { dict: Dict; lang: Locale }) {
  const f = dict.footer;
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer__top">
          <p className="footer__slogan">{dict.home.slogan}</p>
          <WaLink message={dict.wa.generic} params={{ location: "footer", request_type: "general" }}>{f.invite}</WaLink>
        </div>
        <div className="footer__cols">
          <div className="footer__brand">
            <Link href={`/${lang}`} className="footer__logo" aria-label="Opticlean — home">
              <Image src="/img/logo-cutout.webp" alt="Opticlean" width={800} height={253} sizes="192px" />
            </Link>
            <p className="footer__statement">{f.statement}</p>
          </div>
          <nav aria-labelledby="f-shop">
            <h2 id="f-shop" className="footer__h">{dict.nav.shop}</h2>
            <ul>
              <li><Link href={`/${lang}/shop`}>{dict.shop.allCategories}</Link></li>
              <li><Link href={`/${lang}/wholesale`}>{dict.nav.wholesale}</Link></li>
            </ul>
          </nav>
          <nav aria-labelledby="f-company">
            <h2 id="f-company" className="footer__h">Opticlean</h2>
            <ul>
              <li><Link href={`/${lang}/about`}>{dict.nav.about}</Link></li>
              <li><Link href={`/${lang}/contact`}>{dict.nav.contact}</Link></li>
            </ul>
          </nav>
          <nav aria-labelledby="f-legal">
            <h2 id="f-legal" className="footer__h">{f.legal}</h2>
            <ul>
              <li><Link href={`/${lang}/legal/privacy`}>{f.privacy}</Link></li>
              <li><Link href={`/${lang}/legal/terms`}>{f.terms}</Link></li>
              <li><Link href={`/${lang}/legal/shipping`}>{f.shippingPolicy}</Link></li>
              <li><Link href={`/${lang}/legal/returns`}>{f.returns}</Link></li>
            </ul>
          </nav>
          <div>
            <h2 className="footer__h">{f.city}</h2>
            <address>
              {site.address.street}<br />{site.address.city}, {site.address.region} {site.address.postalCode}<br />
              <TelLink href={`tel:${site.phoneE164}`}>{site.phoneDisplay}</TelLink><br />
              <a href={`mailto:${site.email}`}>{site.email}</a>
            </address>
            <p className="small" style={{ marginTop: "var(--s1)" }}>{f.localTime}: <LocalTime lang={lang} /></p>
            <div className="footer__social">
              <a href={site.socials.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="icon-btn"><IconInstagram /></a>
              <a href={site.socials.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="icon-btn"><IconFacebook /></a>
            </div>
          </div>
        </div>
      </div>
      <div className="footer__bottom">
        <p className="wrap">© {new Date().getFullYear()} {site.name}. {f.rights}</p>
      </div>
    </footer>
  );
}
