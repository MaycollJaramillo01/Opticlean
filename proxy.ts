import { NextResponse, type NextRequest } from "next/server";
import { hasLocale, defaultLocale } from "./lib/i18n.ts";

// Adds the language prefix to un-prefixed URLs: saved choice first, then the browser language, then English.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const first = pathname.split("/")[1] ?? "";
  if (hasLocale(first)) return;
  const saved = request.cookies.get("lang")?.value ?? "";
  const browser = request.headers.get("accept-language")?.toLowerCase().startsWith("es") ? "es" : "";
  const lang = hasLocale(saved) ? saved : browser || defaultLocale;
  request.nextUrl.pathname = `/${lang}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(request.nextUrl);
}

export const config = {
  // Skip Next internals, the API, metadata files and anything with a file extension.
  matcher: ["/((?!_next|api|img|video|favicon|icon|apple-icon|opengraph-image|sitemap.xml|robots.txt|.*\..*).*)"],
};
