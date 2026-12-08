import type { StoreHours } from "@/lib/db/schema";

export const AGE_COOKIE = "rondepot-age";
export const CART_KEY = "rondepot-cart";

export const STORE_HOURS: StoreHours = {
  timezone: "America/Santo_Domingo",
  mondayToSaturday: { open: "09:00", close: "22:00" },
  sunday: { open: "09:00", close: "18:00" },
};

export const STORES = [
  {
    slug: "27-de-febrero-199",
    name: "Ron Depot 27 de Febrero #199",
    address: "Av. 27 de Febrero #199",
    city: "Santo Domingo",
    latitude: 18.472011,
    longitude: -69.920264,
    hours: STORE_HOURS,
  },
  {
    slug: "27-de-febrero-516",
    name: "Ron Depot 27 de Febrero #516",
    address: "Av. 27 de Febrero #516",
    city: "Santo Domingo",
    latitude: 18.450521,
    longitude: -69.964856,
    hours: STORE_HOURS,
  },
] as const;

export const CATEGORIES = [
  { slug: "ron", sortOrder: 1, imageUrl: "/categories/ron.jpg" },
  { slug: "cerveza", sortOrder: 2, imageUrl: "/categories/cerveza.jpg" },
  { slug: "whisky", sortOrder: 3, imageUrl: "/categories/whisky.jpg" },
  { slug: "vodka", sortOrder: 4, imageUrl: "/categories/vodka.jpg" },
  { slug: "tequila", sortOrder: 5, imageUrl: "/categories/tequila.jpg" },
  { slug: "vino", sortOrder: 6, imageUrl: "/categories/vino.jpg" },
  { slug: "champan", sortOrder: 7, imageUrl: "/categories/champan.jpg" },
  { slug: "gin", sortOrder: 8, imageUrl: "/categories/gin.jpg" },  
  // { slug: "cocteles", sortOrder: 9 },
  // { slug: "otros", sortOrder: 10 },
] as const;

export type CategorySlug = (typeof CATEGORIES)[number]["slug"];

export function isCategorySlug(value: string): value is CategorySlug {
  return CATEGORIES.some((category) => category.slug === value);
}

export function getCategoryImageUrl(slug: CategorySlug): string | undefined {
  const category = CATEGORIES.find((item) => item.slug === slug);
  if (!category || !("imageUrl" in category)) {
    return undefined;
  }
  return category.imageUrl;
}

export function getCategoryBannerUrl(slug: CategorySlug): string {
  return `/categories/${slug}-banner.jpg`;
}
