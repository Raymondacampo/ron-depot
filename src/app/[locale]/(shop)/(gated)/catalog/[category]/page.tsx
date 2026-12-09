import { getTranslations, setRequestLocale } from "next-intl/server";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { CatalogNav } from "@/components/shop/catalog-nav";
import { ProductCard } from "@/components/shop/product-card";
import { LoadingLabel } from "@/components/shop/loading-label";
import { PageFrame } from "@/components/shop/page-frame";
import { displayBannerClass, displayRibbonClass, panelClass } from "@/components/shop/shop-styles";
import { cn } from "cn";
import {
  getCategoryBannerUrl,
  isCategorySlug,
  isOffersSlug,
  OFFERS_ART,
  OFFERS_SLUG,
  type ShelfSlug,
} from "@/lib/catalog";
import { advertisedOffer, resolvePrice } from "@/lib/money";
import { getCategoryWithProducts, listOfferProducts } from "@/server/catalog";

export const instant = false;

type ShelfProduct = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  imageUrl: string;
  isOnOffer: boolean;
  variants: {
    id: string;
    sizeLabel: string;
    priceCents: number;
    offerPriceCents: number | null;
    stock: number;
  }[];
};

function CatalogBanner({
  title,
  tagline,
  imageUrl,
  responsive = false,
}: {
  title: string;
  tagline: string;
  imageUrl?: string;
  responsive?: boolean;
}) {
  return (
    <header className="relative h-[280px] w-full overflow-hidden md:h-[360px]">
      {responsive ? (
        <picture className="absolute inset-0 block size-full">
          <source media="(min-width: 768px)" srcSet={OFFERS_ART.desktop} />
          <img src={OFFERS_ART.mobile} alt="" className="size-full object-cover object-center" />
        </picture>
      ) : imageUrl ? (
        <Image
          src={imageUrl}
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-center"
          priority
        />
      ) : (
        <div className="absolute inset-0 bg-stage" />
      )}
      <div className="pointer-events-none absolute inset-0 bg-black/30" aria-hidden="true" />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/80 from-10% via-black/50 via-40% to-black/40"
        aria-hidden="true"
      />
      <div className="relative flex h-full items-center">
        <div className="mx-auto w-full max-w-6xl px-4">
          <h1 className={displayBannerClass}>{title}</h1>
          <p className={displayRibbonClass}>{tagline}</p>
        </div>
      </div>
    </header>
  );
}

function ProductGrid({
  products,
  empty,
  linkOffer,
}: {
  products: ShelfProduct[];
  empty: string;
  linkOffer: boolean;
}) {
  if (products.length === 0) {
    return <p className={cn(panelClass, "p-6")}>{empty}</p>;
  }

  return (
    <ul className="grid grid-cols-2 items-stretch gap-4 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((item) => {
        const advertised = linkOffer ? advertisedOffer(item.isOnOffer, item.variants) : null;
        return (
          <li key={item.id} className="h-full">
            <ProductCard
              slug={item.slug}
              name={item.name}
              brand={item.brand}
              imageUrl={item.imageUrl}
              offer={
                advertised
                  ? {
                      variantId: advertised.variant.id,
                      sizeLabel: advertised.variant.sizeLabel,
                      priceCents: advertised.sellingCents,
                      compareAtCents: advertised.compareAtCents,
                    }
                  : null
              }
              variants={item.variants.map((variant) => ({
                priceCents: resolvePrice(item.isOnOffer, variant.priceCents, variant.offerPriceCents).priceCents,
                stock: variant.stock,
              }))}
            />
          </li>
        );
      })}
    </ul>
  );
}

async function CatalogResults({ category }: { category: string }) {
  const offers = isOffersSlug(category);

  if (!offers && !isCategorySlug(category)) {
    notFound();
  }

  const [t, labels, taglines, loaded] = offers
    ? await Promise.all([
        getTranslations("Catalog"),
        getTranslations("Categories"),
        getTranslations("CategoryTaglines"),
        listOfferProducts(),
      ])
    : await Promise.all([
        getTranslations("Catalog"),
        getTranslations("Categories"),
        getTranslations("CategoryTaglines"),
        getCategoryWithProducts(category),
      ]);

  if (!Array.isArray(loaded)) {
    if (!loaded) {
      notFound();
    }
  }

  const products: ShelfProduct[] = Array.isArray(loaded) ? loaded : loaded.products;
  const current: ShelfSlug = offers ? OFFERS_SLUG : category;
  const title = offers ? labels(OFFERS_SLUG) : labels(category);
  const tagline = offers ? taglines(OFFERS_SLUG) : taglines(category);

  return (
    <>
      <CatalogBanner
        title={title}
        tagline={tagline}
        imageUrl={offers ? undefined : getCategoryBannerUrl(category)}
        responsive={offers}
      />
      <div className="flex-1 bg-white text-foreground">
        <CatalogNav current={current} />
        <PageFrame className="md:pt-12">
          <ProductGrid products={products} empty={offers ? t("offersEmpty") : t("empty")} linkOffer={offers} />
        </PageFrame>
      </div>
    </>
  );
}

export default async function CatalogPage({
  params,
}: {
  params: Promise<{ locale: string; category: string }>;
}) {
  const { locale, category } = await params;
  setRequestLocale(locale);

  return (
    <Suspense
      fallback={
        <PageFrame canvas>
          <LoadingLabel />
        </PageFrame>
      }
    >
      <CatalogResults category={category} />
    </Suspense>
  );
}
