import promotions from "../content/promotions.json" with { type: "json" };

export type Promo = (typeof promotions)[number];
/** The promotion to show today: active, and today within [start, end]. Undefined when none is approved. */
export function activePromotion(list: Promo[] = promotions, now = new Date()): Promo | undefined {
  const day = now.toISOString().slice(0, 10);
  return list.find((p) => p.active && p.start <= day && day <= p.end);
}
