import { notFound } from "next/navigation";
import { getDict, hasLocale, locales } from "@/lib/i18n.ts";
import { categories, listItems, getCategory, products } from "@/lib/catalog.ts";
import { pageMeta, JsonLd, breadcrumbLd } from "@/lib/seo.tsx";
import { ShopBrowser } from "@/components/ShopBrowser.tsx";
import { Crumbs } from "@/components/Crumbs.tsx";

export const generateStaticParams = () => locales.flatMap((lang) => categories.map((c) => ({ lang, category: c.slug })));
export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<"/[lang]/shop/[category]">) {
  const { lang, category } = await params;
  const c = getCategory(category);
  if (!hasLocale(lang) || !c) return {};
  const empty = !products.some((p) => p.category === c.slug);
  return pageMeta(lang, `/shop/${c.slug}`, `${c.name[lang]} | Opticlean San Antonio`, `${c.description[lang]} Opticlean, San Antonio, TX.`, { noindex: empty });
}

export default async function CategoryPage({ params }: PageProps<"/[lang]/shop/[category]">) {
  const { lang, category } = await params;
  const c = getCategory(category);
  if (!hasLocale(lang) || !c) notFound();
  const d = getDict(lang);
  const trail = [
    { name: d.common.breadcrumbHome, path: `/${lang}` },
    { name: d.shop.title, path: `/${lang}/shop` },
    { name: c.name[lang], path: `/${lang}/shop/${c.slug}` },
  ];
  return (
    <div className="wrap page">
      <JsonLd data={breadcrumbLd(trail)} />
      <Crumbs items={trail} />
      <h1 className="page__title enter">{c.name[lang]}</h1>
      <p className="lead page__lead enter" style={{ "--i": 1 } as React.CSSProperties}>{c.description[lang]}</p>
      <ShopBrowser products={listItems(lang)} categories={categories} category={c.slug} dict={d} lang={lang} />
    </div>
  );
}
