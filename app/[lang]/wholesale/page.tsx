import Image from "next/image";
import { notFound } from "next/navigation";
import { getDict, hasLocale } from "@/lib/i18n.ts";
import { site } from "@/content/site.ts";
import { pageMeta, JsonLd, breadcrumbLd } from "@/lib/seo.tsx";
import { Crumbs } from "@/components/Crumbs.tsx";
import { WholesaleForm } from "@/components/Forms.tsx";
import { WaLink } from "@/components/WaLink.tsx";

export async function generateMetadata({ params }: PageProps<"/[lang]/wholesale">) {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const d = getDict(lang);
  return pageMeta(lang, "/wholesale", d.wholesale.metaTitle, d.wholesale.metaDescription, { image: "/img/pallets-yard.webp" });
}

export default async function Wholesale({ params }: PageProps<"/[lang]/wholesale">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const d = getDict(lang);
  const w = d.wholesale;
  const trail = [{ name: d.common.breadcrumbHome, path: `/${lang}` }, { name: w.title, path: `/${lang}/wholesale` }];
  return (
    <div className="wrap page">
      <JsonLd data={breadcrumbLd(trail)} />
      <Crumbs items={trail} />
      <div className="split">
        <div className="stack">
          <h1 className="head">{w.title}</h1>
          <p className="lead">{w.intro}</p>
          <WaLink message={d.wa.wholesaleQuick} event="wholesale_quote_click" params={{ location: "wholesale_top", request_type: "wholesale" }}>{d.home.wholesaleCta}</WaLink>
          <h2 className="subhead" style={{ marginTop: "var(--s5)" }}>{w.segmentsTitle}</h2>
          <ul className="segments">{w.segments.map((s) => <li key={s}>{s}</li>)}</ul>
        </div>
        <div className="split__img split__img--tall">
          <Image src="/img/pallets-yard.webp" alt={d.home.aboutTiles[1].alt} width={1200} height={1600} sizes="(max-width: 800px) 100vw, 45vw" priority />
        </div>
      </div>
      <section className="section form-section" aria-labelledby="wholesale-form-title">
        <div>
          <h2 id="wholesale-form-title" className="subhead">{w.formTitle}</h2>
          <p className="muted" style={{ marginTop: "var(--s2)" }}>{w.emailAlt} <a className="link" href={`mailto:${site.email}`}>{site.email}</a></p>
        </div>
        <WholesaleForm dict={d} />
      </section>
    </div>
  );
}
