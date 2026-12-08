import en, { type Dict } from "../content/i18n/en.ts";
import es from "../content/i18n/es.ts";

export const locales = ["en", "es"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";
const dicts: Record<Locale, Dict> = { en, es };

export const hasLocale = (l: string): l is Locale => (locales as readonly string[]).includes(l);
export const getDict = (l: Locale): Dict => dicts[l];
export const otherLocale = (l: Locale): Locale => (l === "en" ? "es" : "en");
/** Fill {n}-style placeholders. */
export const fmt = (s: string, vars: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
export type { Dict };
