import raw from "../content/products.json";
import rawCategories from "../content/categories.json";
import type { Locale } from "./i18n.ts";

export type L10n = { en: string; es: string };
export type L10nList = { en: string[]; es: string[] };
export type Variant = { id: string; label: L10n | null; size: L10n | null; image: number; price: number | null };
export type Product = {
  id: string; slug: string; sku: string | null;
  name: L10n; summary: L10n; description: L10n;
  category: string; color: ColorField; bucketColor: L10n | null;
  images: { src: string; alt: L10n }[];
  variants: Variant[]; variantNote?: L10n; // shown under the variant picker, e.g. what a lid colour means
  price: number | null; currency: "USD";
  availability: "ask" | "in_stock" | "out_of_stock";
  featured: boolean; active: boolean;
  features: L10nList; usage: L10nList; safety: L10nList;
  related: string[]; pending: string[];
  seo: { title: L10n; description: L10n };
};
export type ColorField = "pink" | "sky" | "lilac" | "green" | "orange";
export type Category = { slug: string; name: L10n; description: L10n; color: ColorField; image: string | null; provisional?: boolean };

export const products = (raw as Product[]).filter((p) => p.active);
export const categories = rawCategories as Category[];

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);
export const getCategory = (slug: string) => categories.find((c) => c.slug === slug);
export const productsIn = (slug: string) => products.filter((p) => p.category === slug);
export const featured = () => products.filter((p) => p.featured);
/** Lowest known price for a product, or null when nothing is confirmed. */
export const priceOf = (p: Product, v?: Variant) => v?.price ?? p.price ?? null;
export const money = (n: number, l: Locale) =>
  new Intl.NumberFormat(l === "en" ? "en-US" : "es-US", { style: "currency", currency: "USD" }).format(n);

/** Slim, serialisable shape the client cart needs. */
export type CartCatalogItem = {
  id: string; slug: string; name: string; image: string; color: ColorField; price: number | null;
  variants: { id: string; label: string | null; size: string | null; price: number | null }[];
};
export const cartCatalog = (l: Locale): CartCatalogItem[] =>
  products.map((p) => ({
    id: p.id, slug: p.slug, name: p.name[l], image: p.images[0].src, color: p.color, price: p.price,
    variants: p.variants.map((v) => ({ id: v.id, label: v.label?.[l] ?? null, size: v.size?.[l] ?? null, price: v.price })),
  }));

/** What list views (home story, shop grid) need, in one language. Keeps client payloads small. */
export type ListItem = {
  id: string; slug: string; name: string; summary: string; category: string; categoryName: string;
  color: ColorField; colorLabel: string | null; image: string; imageAlt: string;
  size: string | null; variantId: string; variantLabels: string[]; price: number | null; search: string;
};
export const listItems = (l: Locale, list: Product[] = products): ListItem[] =>
  list.map((p) => {
    const categoryName = getCategory(p.category)?.name[l] ?? "";
    return {
      id: p.id, slug: p.slug, name: p.name[l], summary: p.summary[l], category: p.category, categoryName,
      color: p.color, colorLabel: p.bucketColor?.[l] ?? null, image: p.images[0].src, imageAlt: p.images[0].alt[l],
      size: p.variants[0].size?.[l] ?? null, variantId: p.variants[0].id,
      variantLabels: p.variants.length > 1 ? p.variants.map((v) => v.label?.[l] ?? "") : [],
      price: p.availability === "ask" ? null : p.price,
      search: [p.name.en, p.name.es, p.summary[l], p.bucketColor?.en, p.bucketColor?.es, categoryName].join(" "),
    };
  });
