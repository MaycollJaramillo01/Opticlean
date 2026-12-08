import type { MetadataRoute } from "next";
import { abs } from "@/lib/seo.tsx";

export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", allow: "/", disallow: "/api/" }], sitemap: abs("/sitemap.xml") };
}
