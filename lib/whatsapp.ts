import { site } from "../content/site.ts";
import type { Dict } from "../content/i18n/en.ts";

type Wa = Dict["wa"];
export type OrderLine = { name: string; size?: string | null; variant?: string | null; quantity: number };

/** The only place a wa.me URL is built. */
export const waLink = (message: string) => `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(message)}`;

const lineFields = (wa: Wa, l: OrderLine) =>
  [l.size && `${wa.size}: ${l.size}`, l.variant && `${wa.variant}: ${l.variant}`, `${wa.quantity}: ${l.quantity}`].filter(Boolean) as string[];

export function productMessage(wa: Wa, line: OrderLine, url: string) {
  return [wa.productIntro, `${wa.product}: ${line.name}`, ...lineFields(wa, line), wa.productAsk, `${wa.link}: ${url}`, wa.thanks].join("\n");
}

export function cartMessage(wa: Wa, lines: OrderLine[]) {
  const items = lines.map((l, i) => [`${i + 1}. ${l.name}`, ...lineFields(wa, l)].join("\n"));
  const units = lines.reduce((n, l) => n + l.quantity, 0);
  return [wa.cartIntro, "", ...items, "", `${wa.units}: ${units}`, wa.cartAsk, wa.cartThanks].join("\n");
}

export type WholesaleRequest = { name: string; business: string; city: string; state: string; products: string; quantity: string; comments?: string };
export function wholesaleMessage(wa: Wa, r: WholesaleRequest) {
  return [
    wa.wholesaleIntro,
    `${wa.wholesaleName}: ${r.name}`,
    `${wa.business}: ${r.business}`,
    `${wa.location}: ${r.city}, ${r.state}`,
    `${wa.products}: ${r.products}`,
    `${wa.estQuantity}: ${r.quantity}`,
    r.comments?.trim() && `${wa.comments}: ${r.comments.trim()}`,
    wa.wholesaleAsk,
    wa.thanks,
  ].filter(Boolean).join("\n");
}
