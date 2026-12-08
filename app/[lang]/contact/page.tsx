import { notFound } from "next/navigation";
import { getDict, hasLocale } from "@/lib/i18n.ts";
import { site } from "@/content/site.ts";
import { pageMeta, JsonLd, breadcrumbLd } from "@/lib/seo.tsx";
import { Crumbs } from "@/components/Crumbs.tsx";
import { ContactForm } from "@/components/Forms.tsx";
import { WaLink, TelLink } from "@/components/WaLink.tsx";

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">) {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const d = getDict(lang);
  return pageMeta(lang, "/contact", d.contact.metaTitle, d.contact.metaDescription);
}

export default async function Contact({ params }: PageProps<"/[lang]/contact">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const d = getDict(lang);
  const c = d.contact;
  const trail = [{ name: d.common.breadcrumbHome, path: `/${lang}` }, { name: c.title, path: `/${lang}/contact` }];
  return (
    <div className="wrap page">
      <JsonLd data={breadcrumbLd(trail)} />
      <Crumbs items={trail} />
      <div className="contact-page">
        <div className="stack">
          <h1 className="head">{c.title}</h1>
          <p className="lead">{c.intro}</p>
          <WaLink message={d.wa.contactIntro} params={{ location: "contact_top", request_type: "general" }}>{d.home.heroSecondary}</WaLink>
          <dl className="facts">
            <div><dt>{c.phone}</dt><dd><TelLink className="link" href={`tel:${site.phoneE164}`}>{site.phoneDisplay}</TelLink></dd></div>
            <div><dt>{c.email}</dt><dd><a className="link" href={`mailto:${site.email}`}>{site.email}</a></dd></div>
            <div><dt>{c.address}</dt><dd>{site.address.street}<br />{site.address.city}, {site.address.region} {site.address.postalCode}<br /><a className="link" href={site.mapsUrl} target="_blank" rel="noopener noreferrer">{c.map}</a></dd></div>
            <div><dt>{c.hours}</dt><dd>{site.hours.days[lang]}. {c.hoursPending}</dd></div>
            <div><dt>{c.shipping}</dt><dd>{c.shippingText}</dd></div>
            <div><dt>{c.payments}</dt><dd>{site.paymentMethods.map((p) => d.payments[p]).join(", ")}</dd></div>
            <div><dt>{c.social}</dt><dd><a className="link" href={site.socials.instagram} target="_blank" rel="noopener noreferrer">Instagram</a> · <a className="link" href={site.socials.facebook} target="_blank" rel="noopener noreferrer">Facebook</a> · <a className="link" href={site.googleBusinessUrl} target="_blank" rel="noopener noreferrer">Google</a></dd></div>
          </dl>
        </div>
        <div className="contact-page__form">
          <h2 id="contact-form-title" className="subhead">{c.formTitle}</h2>
          <ContactForm dict={d} />
        </div>
      </div>
    </div>
  );
}
