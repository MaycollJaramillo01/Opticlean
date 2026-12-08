import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import "../sections.css";
import { getDict, hasLocale, locales } from "@/lib/i18n.ts";
import { cartCatalog } from "@/lib/catalog.ts";
import { site } from "@/content/site.ts";
import { JsonLd, businessLd, websiteLd } from "@/lib/seo.tsx";
import { CartProvider } from "@/components/Cart.tsx";
import { Header } from "@/components/Header.tsx";
import { Footer } from "@/components/Footer.tsx";
import { Effects } from "@/components/Effects.tsx";
import { Consent } from "@/components/Consent.tsx";
import { PromoPopup } from "@/components/Promo.tsx";

const sans = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

export const generateStaticParams = () => locales.map((lang) => ({ lang }));
export const dynamicParams = false;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.shortName, template: "%s" },
  applicationName: site.shortName,
  formatDetection: { telephone: false },
};
export const viewport: Viewport = { themeColor: "#5b0a57", width: "device-width", initialScale: 1 };

export default async function Layout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDict(lang);
  return (
    <html lang={lang} className={sans.variable}>
      <head>
        {/* Marks JS as available before paint so entrance animations never hide content without JS */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <JsonLd data={businessLd(lang)} />
        <JsonLd data={websiteLd(lang)} />
      </head>
      <body>
        <a className="skip" href="#main">{dict.skip}</a>
        <CartProvider catalog={cartCatalog(lang)} dict={dict} lang={lang}>
          <Header dict={dict} lang={lang} />
          <main id="main">{children}</main>
          <Footer dict={dict} lang={lang} />
          <PromoPopup dict={dict} lang={lang} />
        </CartProvider>
        <Effects />
        <Consent dict={dict} />
      </body>
    </html>
  );
}
