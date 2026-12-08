"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import en from "@/content/i18n/en.ts";
import es from "@/content/i18n/es.ts";
import { WaLink } from "@/components/WaLink.tsx";

export default function NotFound() {
  const lang = usePathname()?.startsWith("/es") ? "es" : "en";
  const d = lang === "es" ? es : en;
  return (
    <div className="wrap page notfound">
      <h1 className="head">{d.notFound.title}</h1>
      <p className="lead">{d.notFound.text}</p>
      <div className="notfound__actions">
        <Link className="btn btn--primary" href={`/${lang}/shop`}>{d.notFound.shop}</Link>
        <WaLink message={d.wa.generic} params={{ location: "404", request_type: "general" }}>{d.home.heroSecondary}</WaLink>
        <Link className="arrow-link" href={`/${lang}`}>{d.notFound.home}</Link>
      </div>
    </div>
  );
}
