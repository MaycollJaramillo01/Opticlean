import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDict, hasLocale } from "@/lib/i18n.ts";
import { listItems } from "@/lib/catalog.ts";
import { site } from "@/content/site.ts";
import { pageMeta } from "@/lib/seo.tsx";
import { ProductCard } from "@/components/HomeParts.tsx";
import { IconCheck } from "@/components/Icons.tsx";
import { ContactForm } from "@/components/Forms.tsx";
import { WaLink, TelLink } from "@/components/WaLink.tsx";
import { IconArrow } from "@/components/Icons.tsx";
import { LazyVideo } from "@/components/LazyVideo.tsx";

export async function generateMetadata({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const d = getDict(lang);
  return pageMeta(lang, "", d.home.metaTitle, d.home.metaDescription);
}

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const d = getDict(lang);
  const h = d.home;
  const items = listItems(lang);
  const photos = [
    { src: "pallets-warehouse", w: 1600, h: 2133 },
    { src: "pallets-yard", w: 1200, h: 1600 },
    { src: "video", w: 480, h: 790 },
    { src: "pumps-box", w: 736, h: 731 },
  ];

  return (
    <>
      {/* Hero: the real wall of Opticlean buckets, the title, two ways to start, and every colour one tap away */}
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero__media">
          <Image src="/img/bucket-wall.webp" alt={h.aboutTiles[4].alt} fill priority sizes="100vw" />
        </div>
        <div className="wrap hero__inner">
          <div className="hero__text">
            <h1 id="hero-title" className="hero__title enter">{h.heroTitle}</h1>
            <p className="hero__lead enter" style={{ "--i": 1 } as React.CSSProperties}>{h.heroText}</p>
            <div className="hero__actions enter" style={{ "--i": 2 } as React.CSSProperties}>
              <Link className="btn btn--white" href={`/${lang}/shop`}>{h.heroPrimary}</Link>
              <WaLink message={d.wa.generic} params={{ location: "hero", request_type: "general" }}>{h.heroSecondary}</WaLink>
            </div>
            <nav className="hero__chips enter" style={{ "--i": 3 } as React.CSSProperties} aria-labelledby="chips-title">
              <h2 id="chips-title">{h.chipsLabel}</h2>
              <ul role="list">
                {items.map((p) => (
                  <li key={p.id}>
                    <Link href={`/${lang}/product/${p.slug}`}>
                      <Image src={p.image} alt="" width={96} height={96} />
                      {p.colorLabel ?? h.pumpChip}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
        <div className="hero__band">
          <ul className="wrap hero__facts" role="list">
            {h.heroFacts.map((f) => <li key={f}><IconCheck /> {f}</li>)}
          </ul>
        </div>
      </section>

      {/* Products: every product, with its price line and both ways to order */}
      <section className="section wrap" aria-labelledby="products-title">
        <div className="sec-head">
          <h2 id="products-title" className="head" data-reveal>{h.productsTitle}</h2>
          <div className="sec-head__side" data-reveal style={{ "--i": 1 } as React.CSSProperties}>
            <p className="lead">{h.productsText}</p>
            <Link className="arrow-link" href={`/${lang}/shop`}>{h.productsAll} <IconArrow /></Link>
          </div>
        </div>
        <ul className="tiles tiles--home" role="list">
          {items.map((p, i) => <ProductCard key={p.id} p={p} dict={d} lang={lang} location="home_products" i={i} />)}
        </ul>
      </section>

      {/* How ordering works: three steps beside the van being loaded */}
      <section className="how-band" aria-labelledby="how-title">
        <div className="wrap how-band__grid">
          <div className="how-band__text">
            <h2 id="how-title" className="head" data-reveal>{d.about.howTitle}</h2>
            <ol className="steps" data-reveal style={{ "--i": 1 } as React.CSSProperties}>
              {d.about.how.map((s) => <li key={s}>{s}</li>)}
            </ol>
            <div data-reveal style={{ "--i": 2 } as React.CSSProperties}>
              <WaLink message={d.wa.generic} params={{ location: "home_how", request_type: "general" }}>{h.heroSecondary}</WaLink>
            </div>
          </div>
          <div className="how-band__img" data-reveal style={{ "--i": 1 } as React.CSSProperties}>
            <Image src="/img/van-load.webp" alt={h.howPhotoAlt} width={900} height={1600} sizes="(max-width: 860px) 100vw, 40vw" />
          </div>
        </div>
      </section>

      {/* Wholesale: the pallet, and the quote */}
      <section className="wholesale-band" aria-labelledby="wholesale-title">
        <div className="wholesale-band__img">
          <Image src="/img/pallets-warehouse.webp" alt={h.wholesaleAlt} width={1600} height={2133} sizes="(max-width: 860px) 100vw, 50vw" />
        </div>
        <div className="wholesale-band__text">
          <h2 id="wholesale-title" className="head" data-reveal>{h.wholesaleTitle}</h2>
          <p className="lead" data-reveal style={{ "--i": 1 } as React.CSSProperties}>{h.wholesaleText}</p>
          <p className="wholesale-band__fact" data-reveal style={{ "--i": 2 } as React.CSSProperties}>{h.wholesaleFact}</p>
          <div className="wholesale-band__actions" data-reveal style={{ "--i": 3 } as React.CSSProperties}>
            <WaLink message={d.wa.wholesaleQuick} className="btn btn--white" event="wholesale_quote_click" params={{ location: "home_wholesale", request_type: "wholesale" }}>{h.wholesaleCta}</WaLink>
            <Link className="btn btn--ghost" href={`/${lang}/wholesale`}>{h.wholesaleForm}</Link>
          </div>
        </div>
      </section>

      {/* Meet Opticlean: real photographs and the trailer clip, set as justified rows */}
      <section className="section" aria-labelledby="about-title">
        <div className="wrap sec-head">
          <h2 id="about-title" className="head" data-reveal>{h.aboutTitle}</h2>
          <div className="sec-head__side" data-reveal style={{ "--i": 1 } as React.CSSProperties}>
            <p className="lead">{h.aboutText}</p>
            <Link className="arrow-link" href={`/${lang}/about`}>{h.aboutCta} <IconArrow /></Link>
          </div>
        </div>
        <ul className="wrap gallery" role="list">
          {photos.map((ph, i) => (
            <li key={ph.src} className="gallery__item" style={{ "--ratio": ph.w / ph.h } as React.CSSProperties} data-reveal>
              <div className="gallery__img">
                {ph.src === "video"
                  ? <LazyVideo src="/video/opticlean.mp4" poster="/img/trailer-poster.webp" label={h.aboutTiles[i].alt} width={ph.w} height={ph.h} />
                  : <Image src={`/img/${ph.src}.webp`} alt={h.aboutTiles[i].alt} width={ph.w} height={ph.h} sizes="(max-width: 860px) 60vw, 50vw" />}
              </div>
              <p className="gallery__cap">{h.aboutTiles[i].caption}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Contact: every way to reach Opticlean, and the form */}
      <section className="contact-band" aria-labelledby="contact-title">
        <div className="wrap contact-band__grid">
          <div>
            <h2 id="contact-title" className="head" data-reveal>{h.contactTitle}</h2>
            <div className="contact-band__cta" data-reveal style={{ "--i": 1 } as React.CSSProperties}>
              <WaLink message={d.wa.generic} params={{ location: "home_contact", request_type: "general" }}>{h.heroSecondary}</WaLink>
              <TelLink className="btn btn--quiet" href={`tel:${site.phoneE164}`}>{site.phoneDisplay}</TelLink>
            </div>
            <dl className="facts" data-reveal style={{ "--i": 2 } as React.CSSProperties}>
              <div><dt>{d.contact.email}</dt><dd><a className="link" href={`mailto:${site.email}`}>{site.email}</a></dd></div>
              <div><dt>{d.contact.address}</dt><dd>{site.address.street}, {site.address.city}, {site.address.region} {site.address.postalCode}<br /><a className="link" href={site.mapsUrl} target="_blank" rel="noopener noreferrer">{d.contact.map}</a></dd></div>
              <div><dt>{d.contact.hours}</dt><dd>{site.hours.days[lang]}. {d.contact.hoursPending}</dd></div>
              <div><dt>{d.contact.shipping}</dt><dd>{d.contact.shippingText}</dd></div>
              <div><dt>{d.contact.payments}</dt><dd>{site.paymentMethods.map((p) => d.payments[p]).join(", ")}</dd></div>
            </dl>
          </div>
          <div className="contact-band__form" data-reveal style={{ "--i": 1 } as React.CSSProperties}>
            <h3 id="contact-form-title" className="subhead">{d.contact.formTitle}</h3>
            <ContactForm dict={d} />
          </div>
        </div>
      </section>
    </>
  );
}
