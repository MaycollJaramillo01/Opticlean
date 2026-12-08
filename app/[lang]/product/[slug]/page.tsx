import Link from "next/link";
import { notFound } from "next/navigation";
import { getDict, hasLocale, locales } from "@/lib/i18n.ts";
import { getCategory, getProduct, listItems, products } from "@/lib/catalog.ts";
import { site } from "@/content/site.ts";
import { pageMeta, JsonLd, breadcrumbLd, productLd } from "@/lib/seo.tsx";
import { Purchase } from "@/components/Purchase.tsx";
import { Crumbs } from "@/components/Crumbs.tsx";
import { ProductCard } from "@/components/HomeParts.tsx";

export const generateStaticParams = () => locales.flatMap((lang) => products.map((p) => ({ lang, slug: p.slug })));
export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<"/[lang]/product/[slug]">) {
  const { lang, slug } = await params;
  const p = getProduct(slug);
  if (!hasLocale(lang) || !p) return {};
  return pageMeta(lang, `/product/${p.slug}`, p.seo.title[lang], p.seo.description[lang], { image: p.images[0].src });
}

export default async function ProductPage({ params }: PageProps<"/[lang]/product/[slug]">) {
  const { lang, slug } = await params;
  const p = getProduct(slug);
  if (!hasLocale(lang) || !p) notFound();
  const d = getDict(lang);
  const c = getCategory(p.category);
  const url = `${site.url}/${lang}/product/${p.slug}`;
  const trail = [
    { name: d.common.breadcrumbHome, path: `/${lang}` },
    { name: d.shop.title, path: `/${lang}/shop` },
    ...(c ? [{ name: c.name[lang], path: `/${lang}/shop/${c.slug}` }] : []),
    { name: p.name[lang], path: `/${lang}/product/${p.slug}` },
  ];
  const related = p.related.map(getProduct).filter((x) => x !== undefined);

  return (
    <div className="wrap page">
      <JsonLd data={breadcrumbLd(trail)} />
      <JsonLd data={productLd(p, lang)} />
      <Crumbs items={trail} />
      <Purchase product={p} dict={d} lang={lang} url={url}>
        <h1 className="pdp__title">{p.name[lang]}</h1>
        <p className="pdp__summary">{p.summary[lang]}</p>
        {c && <p className="pdp__cat"><Link href={`/${lang}/shop/${c.slug}`}>{c.name[lang]}</Link></p>}
      </Purchase>

      <div className="pdp-info">
        <section aria-labelledby="desc" data-reveal>
          <h2 id="desc" className="lead">{d.product.description}</h2>
          <p>{p.description[lang]}</p>
          {p.pending.length > 0 && <p className="small muted">{d.product.pendingNote}</p>}
        </section>
        {p.features[lang].length > 0 && (
          <section aria-labelledby="feat" data-reveal style={{ "--i": 1 } as React.CSSProperties}>
            <h2 id="feat" className="lead">{d.product.features}</h2>
            <ul className="bullets">{p.features[lang].map((f) => <li key={f}>{f}</li>)}</ul>
          </section>
        )}
        <section aria-labelledby="use" data-reveal style={{ "--i": 2 } as React.CSSProperties}>
          <h2 id="use" className="lead">{d.product.usage}</h2>
          {p.usage[lang].length ? <ol className="bullets">{p.usage[lang].map((u) => <li key={u}>{u}</li>)}</ol> : <p>{d.product.usagePending}</p>}
        </section>
        {p.safety[lang].length > 0 && (
          <section aria-labelledby="safe" data-reveal style={{ "--i": 3 } as React.CSSProperties}>
            <h2 id="safe" className="lead">{d.product.safety}</h2>
            <ul className="bullets">{p.safety[lang].map((s) => <li key={s}>{s}</li>)}</ul>
          </section>
        )}
        <section aria-labelledby="ship" data-reveal style={{ "--i": 4 } as React.CSSProperties}>
          <h2 id="ship" className="lead">{d.product.shipping}</h2>
          <p>{d.product.shippingText}</p>
        </section>
      </div>

      {related.length > 0 && (
        <section className="related" aria-labelledby="rel">
          <h2 id="rel" className="head" data-reveal>{d.product.related}</h2>
          <ul className="tiles" role="list">
            {listItems(lang, related).map((r) => <ProductCard key={r.id} p={r} dict={d} lang={lang} location="product_related" />)}
          </ul>
        </section>
      )}
    </div>
  );
}
