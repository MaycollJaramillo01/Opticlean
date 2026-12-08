import { notFound } from "next/navigation";
import { getDict, hasLocale } from "@/lib/i18n.ts";
import { categories, listItems } from "@/lib/catalog.ts";
import { pageMeta, JsonLd, breadcrumbLd } from "@/lib/seo.tsx";
import { ShopBrowser } from "@/components/ShopBrowser.tsx";
import { Crumbs } from "@/components/Crumbs.tsx";

export async function generateMetadata({ params }: PageProps<"/[lang]/shop">) {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const d = getDict(lang);
  return pageMeta(lang, "/shop", d.shop.metaTitle, d.shop.metaDescription);
}

export default async function Shop({ params }: PageProps<"/[lang]/shop">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const d = getDict(lang);
  const trail = [{ name: d.common.breadcrumbHome, path: `/${lang}` }, { name: d.shop.title, path: `/${lang}/shop` }];
  return (
    <div className="wrap page">
      <JsonLd data={breadcrumbLd(trail)} />
      <Crumbs items={trail} />
      <h1 className="page__title enter">{d.shop.title}</h1>
      <p className="lead page__lead enter" style={{ "--i": 1 } as React.CSSProperties}>{d.shop.lead}</p>
      <ShopBrowser products={listItems(lang)} categories={categories} category={null} dict={d} lang={lang} />
    </div>
  );
}
