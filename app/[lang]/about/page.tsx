import Image from "next/image";
import { notFound } from "next/navigation";
import { getDict, hasLocale } from "@/lib/i18n.ts";
import { pageMeta, JsonLd, breadcrumbLd, faqLd } from "@/lib/seo.tsx";
import { Crumbs } from "@/components/Crumbs.tsx";
import { WaLink } from "@/components/WaLink.tsx";

export async function generateMetadata({ params }: PageProps<"/[lang]/about">) {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const d = getDict(lang);
  return pageMeta(lang, "/about", d.about.metaTitle, d.about.metaDescription);
}

export default async function About({ params }: PageProps<"/[lang]/about">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const d = getDict(lang);
  const a = d.about;
  const trail = [{ name: d.common.breadcrumbHome, path: `/${lang}` }, { name: a.title, path: `/${lang}/about` }];
  return (
    <div className="wrap page">
      <JsonLd data={breadcrumbLd(trail)} />
      <JsonLd data={faqLd(a.faq)} />
      <Crumbs items={trail} />
      <div className="split">
        <div className="stack">
          <h1 className="head">{a.title}</h1>
          <p className="lead">{a.lead}</p>
          {a.body.map((p) => <p key={p}>{p}</p>)}
          <WaLink message={d.wa.generic} params={{ location: "about", request_type: "general" }}>{d.home.heroSecondary}</WaLink>
        </div>
        <div className="split__img">
          <Image src="/img/bucket-wall.webp" alt={d.home.aboutTiles[4].alt} width={2000} height={1159} sizes="(max-width: 800px) 100vw, 50vw" priority />
        </div>
      </div>

      <section className="section how" aria-labelledby="how">
        <h2 id="how" className="head">{a.howTitle}</h2>
        <ol className="steps">
          {a.how.map((s) => <li key={s}>{s}</li>)}
        </ol>
      </section>

      <section className="faq" aria-labelledby="faq">
        <h2 id="faq" className="head">{a.faqTitle}</h2>
        <div>
          {a.faq.map((f) => (
            <details key={f.q} className="faq__item">
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
