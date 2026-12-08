import type { Metadata } from "next";
import { site } from "../content/site.ts";
import type { Product } from "./catalog.ts";
import type { Locale } from "./i18n.ts";

export const abs = (path: string) => new URL(path, site.url).toString();

/** Per-page metadata: canonical, hreflang pair, Open Graph. `path` is the part after /{lang}. */
export function pageMeta(lang: Locale, path: string, title: string, description: string, opts: { noindex?: boolean; image?: string } = {}): Metadata {
  const url = `/${lang}${path}`;
  return {
    title, description,
    alternates: { canonical: url, languages: { en: `/en${path}`, es: `/es${path}`, "x-default": `/en${path}` } },
    openGraph: {
      title, description, url, siteName: site.shortName, type: "website",
      locale: lang === "en" ? "en_US" : "es_US",
      images: [{ url: opts.image ?? "/img/bucket-wall.webp", width: 2000, height: 1159 }],
    },
    twitter: { card: "summary_large_image", title, description },
    robots: opts.noindex ? { index: false, follow: true } : undefined,
  };
}

const address = {
  "@type": "PostalAddress",
  streetAddress: site.address.street, addressLocality: site.address.city, addressRegion: site.address.region,
  postalCode: site.address.postalCode, addressCountry: site.address.country,
};

/** Organization + local business (WholesaleStore). Opening hours are left out until confirmed. */
export function businessLd(lang: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": ["WholesaleStore", "Organization"],
    "@id": abs("/#business"),
    name: site.name, url: abs(`/${lang}`), logo: abs("/img/logo.png"), image: abs("/img/bucket-wall.webp"),
    telephone: site.phoneE164, email: site.email, address,
    areaServed: [{ "@type": "City", name: "San Antonio, TX" }, ...site.shippingStates.map((s) => ({ "@type": "State", name: s }))],
    knowsLanguage: ["en", "es"],
    paymentAccepted: "Bank transfer, Card, Zelle, Check, Cash",
    currenciesAccepted: "USD",
    sameAs: [site.socials.instagram, site.socials.facebook],
    contactPoint: { "@type": "ContactPoint", telephone: site.phoneE164, contactType: "sales", availableLanguage: ["English", "Spanish"] },
  };
}

export const websiteLd = (lang: Locale) => ({
  "@context": "https://schema.org", "@type": "WebSite", "@id": abs("/#website"), name: site.shortName, url: abs(`/${lang}`),
  inLanguage: lang, publisher: { "@id": abs("/#business") },
  potentialAction: { "@type": "SearchAction", target: `${abs(`/${lang}/shop`)}?q={search_term_string}`, "query-input": "required name=search_term_string" },
});

export const breadcrumbLd = (items: { name: string; path: string }[]) => ({
  "@context": "https://schema.org", "@type": "BreadcrumbList",
  itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: abs(it.path) })),
});

/** Product without Offer unless a price is confirmed: no invented prices, ratings or reviews. */
export function productLd(p: Product, lang: Locale) {
  const price = p.price ?? p.variants.find((v) => v.price != null)?.price ?? null;
  return {
    "@context": "https://schema.org", "@type": "Product",
    name: p.name[lang], description: p.description[lang], image: p.images.map((i) => abs(i.src)),
    sku: p.sku ?? undefined, brand: { "@type": "Brand", name: site.shortName }, category: p.category,
    ...(price != null && p.availability !== "ask"
      ? { offers: { "@type": "Offer", price, priceCurrency: p.currency, url: abs(`/${lang}/product/${p.slug}`),
          availability: p.availability === "in_stock" ? "https://schema.org/InStock" : "https://schema.org/OutOfStock", seller: { "@id": abs("/#business") } } }
      : {}),
  };
}

export const faqLd = (faq: { q: string; a: string }[]) => ({
  "@context": "https://schema.org", "@type": "FAQPage",
  mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});

export const JsonLd = ({ data }: { data: object }) => (
  // JSON.stringify output with "<" escaped cannot break out of the script tag.
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\u003c") }} />
);
