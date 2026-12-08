// GA4/GTM-ready event layer. Events go to window.dataLayer; GTM is only loaded after consent (see Consent.tsx).
// Never pass form contents or personal data here.
type Params = Record<string, string | number | boolean | null | undefined>;
declare global { interface Window { dataLayer?: unknown[] } }

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;

/** Remember campaign parameters for the visit so WhatsApp clicks can be attributed. */
export function captureUtm() {
  const q = new URLSearchParams(location.search);
  const found = UTM_KEYS.filter((k) => q.get(k));
  if (found.length) sessionStorage.setItem("utm", JSON.stringify(Object.fromEntries(found.map((k) => [k, q.get(k)]))));
}

export function track(event: string, params: Params = {}) {
  if (typeof window === "undefined") return;
  let utm: Params = {};
  try { utm = JSON.parse(sessionStorage.getItem("utm") ?? "{}"); } catch {}
  (window.dataLayer ??= []).push({ event, language: document.documentElement.lang, ...utm, ...params });
}
