export type SearchableVariant = {
  id: string;
  sizeLabel: string;
  priceCents: number;
  offerPriceCents: number | null;
  stock: number;
};

export type SearchableProduct = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  descriptionEs: string;
  descriptionEn: string;
  imageUrl: string;
  isOnOffer: boolean;
  offersOnly: boolean;
  categorySlug: string | null;
  createdAt: string;
  variants: SearchableVariant[];
};

export type SearchRankOptions = {
  locale: string;
  categoryLabel: (slug: string) => string;
  offersLabel: string;
};

function fold(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .trim();
}

function includesFolded(haystack: string, needle: string) {
  return fold(haystack).includes(needle);
}

function scoreProduct(product: SearchableProduct, needle: string, options: SearchRankOptions) {
  const name = fold(product.name);
  const brand = fold(product.brand);
  const slug = fold(product.slug);
  const localeDescription = options.locale === "en" ? product.descriptionEn : product.descriptionEs;
  const otherDescription = options.locale === "en" ? product.descriptionEs : product.descriptionEn;
  const categorySlug = product.categorySlug ?? "";
  const categoryLabel = product.categorySlug ? options.categoryLabel(product.categorySlug) : "";
  const offerHit = product.isOnOffer && includesFolded(options.offersLabel, needle);
  const sizeHit = product.variants.some((variant) => includesFolded(variant.sizeLabel, needle));

  if (name === needle) return 100;
  if (name.startsWith(needle)) return 80;
  if (name.includes(needle)) return 60;
  if (brand === needle || brand.startsWith(needle)) return 50;
  if (brand.includes(needle)) return 40;
  if (
    (categorySlug && includesFolded(categorySlug, needle)) ||
    (categoryLabel && includesFolded(categoryLabel, needle)) ||
    offerHit
  ) {
    return 35;
  }
  if (slug.includes(needle)) return 32;
  if (sizeHit) return 25;
  if (includesFolded(localeDescription, needle)) return 15;
  if (includesFolded(otherDescription, needle)) return 8;
  return 0;
}

export function rankSearchResults(
  products: SearchableProduct[],
  query: string,
  options: SearchRankOptions,
) {
  const needle = fold(query);
  if (!needle) {
    return [];
  }

  return products
    .map((product) => ({ product, score: scoreProduct(product, needle, options) }))
    .filter((entry) => entry.score > 0)
    .sort((left, right) => {
      if (right.score !== left.score) {
        return right.score - left.score;
      }
      const created = left.product.createdAt.localeCompare(right.product.createdAt);
      if (created !== 0) {
        return created;
      }
      return left.product.name.localeCompare(right.product.name);
    })
    .map((entry) => entry.product);
}

export function toSearchableProduct(product: {
  id: string;
  slug: string;
  name: string;
  brand: string;
  descriptionEs: string;
  descriptionEn: string;
  imageUrl: string;
  isOnOffer: boolean;
  offersOnly: boolean;
  createdAt: Date;
  category: { slug: string } | null;
  variants: SearchableVariant[];
}): SearchableProduct {
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    brand: product.brand,
    descriptionEs: product.descriptionEs,
    descriptionEn: product.descriptionEn,
    imageUrl: product.imageUrl,
    isOnOffer: product.isOnOffer,
    offersOnly: product.offersOnly,
    categorySlug: product.category?.slug ?? null,
    createdAt: product.createdAt.toISOString(),
    variants: product.variants.map((variant) => ({
      id: variant.id,
      sizeLabel: variant.sizeLabel,
      priceCents: variant.priceCents,
      offerPriceCents: variant.offerPriceCents,
      stock: variant.stock,
    })),
  };
}
