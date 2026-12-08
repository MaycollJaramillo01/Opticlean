import { notFound } from "next/navigation";
import { getDict, hasLocale, locales } from "@/lib/i18n.ts";
import { legal, type LegalKey } from "@/content/legal.ts";
import { pageMeta } from "@/lib/seo.tsx";
import { Crumbs } from "@/components/Crumbs.tsx";

const keys = Object.keys(legal) as LegalKey[];
export const generateStaticParams = () => locales.flatMap((lang) => keys.map((doc) => ({ lang, doc })));
export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<"/[lang]/legal/[doc]">) {
  const { lang, doc } = await params;
  const l = legal[doc as LegalKey];
  if (!hasLocale(lang) || !l) return {};
  return pageMeta(lang, `/legal/${doc}`, `${l.title[lang]} | Opticlean`, l.body[lang][0].slice(0, 155), { noindex: !l.approved });
}

export default async function Legal({ params }: PageProps<"/[lang]/legal/[doc]">) {
  const { lang, doc } = await params;
  const l = legal[doc as LegalKey];
  if (!hasLocale(lang) || !l) notFound();
  const d = getDict(lang);
  return (
    <div className="wrap page legal">
      <Crumbs items={[{ name: d.common.breadcrumbHome, path: `/${lang}` }, { name: l.title[lang], path: `/${lang}/legal/${doc}` }]} />
      <h1 className="head">{l.title[lang]}</h1>
      {!l.approved && <p className="alert alert--err">{d.legal.draft}</p>}
      <p className="small muted">{d.legal.updated}: {l.updated}</p>
      <div className="stack legal__body">{l.body[lang].map((p) => <p key={p}>{p}</p>)}</div>
    </div>
  );
}
