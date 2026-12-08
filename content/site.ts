// Single source of truth for the business data. Every component reads from here.
// Values marked `confirmed: false` are owner-provided but still need confirmation (see PENDING-DATA.md).
export const site = {
  name: "Opticlean LLC",
  shortName: "Opticlean",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://theopticlean.com",
  representative: "Armando Compean",
  whatsappNumber: "12107530404", // digits only, used for wa.me links
  phoneDisplay: "+1 (210) 753-0404",
  phoneE164: "+12107530404",
  email: "armandonbc6@gmail.com", // owner-provided, pending confirmation as the public sales email
  address: {
    street: "513 Pleasanton Rd",
    city: "San Antonio",
    region: "TX",
    postalCode: "78214",
    country: "US",
    confirmed: false, // public listings show another business at this address; confirm before launch
  },
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=513+Pleasanton+Rd+San+Antonio+TX+78214",
  googleBusinessUrl: "https://share.google/0F2oSUlN2j2WeUpIC",
  socials: {
    instagram: "https://www.instagram.com/theopticlean/",
    facebook: "https://www.facebook.com/p/Opticleanllc-61567279105529/",
  },
  // Owner gave "Monday to Saturday, 9 p.m. to 6 p.m.": the times are inconsistent, so only the days are shown.
  hours: { days: { en: "Monday to Saturday", es: "Lunes a sábado" }, opens: null as string | null, closes: null as string | null },
  yearsExperience: 6, // owner-declared
  paymentMethods: ["bank", "card", "zelle", "check", "cash"] as const,
  shippingStates: ["TX", "CA", "AZ", "NM", "LA", "FL", "GA"], // owner-mentioned markets, confirmed order by order
} as const;

export type PaymentMethod = (typeof site.paymentMethods)[number];
