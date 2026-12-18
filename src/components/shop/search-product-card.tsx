"use client";

import { useTranslations } from "next-intl";

import { displayLabelClass } from "@/components/shop/shop-styles";
import { Link } from "@/lib/i18n/navigation";
import { advertisedOffer, formatDop, resolvePrice } from "@/lib/money";
import type { SearchableProduct } from "@/lib/search";
import { cn } from "cn";

export function SearchProductCard({
  product,
  onNavigate,
}: {
  product: SearchableProduct;
  onNavigate?: () => void;
}) {
  const t = useTranslations("Catalog");
  const productT = useTranslations("Product");
  const categories = useTranslations("Categories");
  const advertised = advertisedOffer(product.isOnOffer, product.variants);
  const prices = product.variants.map(
    (variant) => resolvePrice(product.isOnOffer, variant.priceCents, variant.offerPriceCents).priceCents,
  );
  const lowest = prices.length ? Math.min(...prices) : 0;
  const from = product.variants.length > 1;
  const anyUnavailable = product.variants.some((variant) => variant.stock <= 0);
  const categoryLabel = product.categorySlug
    ? categories(product.categorySlug as Parameters<typeof categories>[0])
    : product.isOnOffer
      ? categories("ofertas")
      : null;
  const sizes = product.variants.map((variant) => variant.sizeLabel).join(", ");
  const href = advertised
    ? `/products/${product.slug}?size=${advertised.variant.id}`
    : `/products/${product.slug}`;

  return (
    <Link
      href={href}
      onClick={onNavigate}
      className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-x-3 rounded-lg px-1 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <span className="relative block overflow-hidden bg-white">
        <img
          src={product.imageUrl}
          alt={`${product.name} ${product.brand}`}
          className="aspect-[2/3] w-full bg-white object-contain"
        />
        {advertised ? (
          <span className="pointer-events-none absolute top-1 left-1 rounded-md bg-brand px-1.5 py-0.5 font-anton text-xs font-normal uppercase leading-none tracking-wider text-white">
            {productT("offer")}
          </span>
        ) : null}
      </span>
      <span className="min-w-0">
        <span className={cn(displayLabelClass, "line-clamp-2 text-xl")}>{product.name}</span>
        <span className="mt-1 block text-sm text-muted-foreground">{product.brand}</span>
        <span className="mt-0.5 block text-sm text-muted-foreground">
          {[categoryLabel, sizes].filter(Boolean).join(", ")}
        </span>
        {advertised ? (
          <span className="mt-1 flex flex-col font-semibold tabular-nums text-foreground">
            <span className="sr-only">{productT("wasPrice", { price: formatDop(advertised.compareAtCents) })}</span>
            <span aria-hidden="true" className="text-sm font-normal leading-snug text-muted-foreground line-through">
              {formatDop(advertised.compareAtCents)}
            </span>
            <span className="leading-snug text-brand">{formatDop(advertised.sellingCents)}</span>
          </span>
        ) : prices.length > 0 ? (
          <span className="mt-1 block font-semibold tabular-nums text-foreground">
            {from ? t("fromPrice", { price: formatDop(lowest) }) : formatDop(lowest)}
          </span>
        ) : null}
        {anyUnavailable ? (
          <span className="mt-0.5 block text-sm text-muted-foreground">{t("unavailable")}</span>
        ) : null}
      </span>
    </Link>
  );
}
