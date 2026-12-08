import type { MetadataRoute } from "next";
import { categories, products } from "@/lib/catalog.ts";
import { legal } from "@/content/legal.ts";
import { abs } from "@/lib/seo.tsx";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "", "/shop", "/about", "/wholesale", "/contact",
    ...categories.filter((c) => products.some((p) => p.category === c.slug)).map((c) => `/shop/${c.slug}`),
    ...products.map((p) => `/product/${p.slug}`),
    ...Object.entries(legal).filter(([, l]) => l.approved).map(([k]) => `/legal/${k}`),
  ];
  return paths.flatMap((p) => ["en", "es"].map((l) => ({
    url: abs(`/${l}${p}`),
    alternates: { languages: { en: abs(`/en${p}`), es: abs(`/es${p}`) } },
    changeFrequency: p.startsWith("/product") ? "weekly" : "monthly",
    priority: p === "" ? 1 : p.startsWith("/product") ? 0.7 : 0.6,
  })));
}
