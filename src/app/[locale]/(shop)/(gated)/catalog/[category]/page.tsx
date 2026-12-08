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
import { getCategoryBannerUrl, isCategorySlug } from "@/lib/catalog";
import { getCategoryWithProducts } from "@/server/catalog";

export const instant = false;

async function CatalogResults({ category }: { category: string }) {
  const t = await getTranslations("Catalog");
  const labels = await getTranslations("Categories");
  const taglines = await getTranslations("CategoryTaglines");
  if (!isCategorySlug(category)) {
    notFound();
  }

  const row = await getCategoryWithProducts(category);
  if (!row) {
    notFound();
  }

  const imageUrl = getCategoryBannerUrl(category);
  const title = labels(category);
  const tagline = taglines(category);

  return (
    <>
      <header className="relative h-[280px] w-full overflow-hidden md:h-[360px]">
        {imageUrl ? (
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
      <div className="flex-1 bg-white text-foreground">
        <CatalogNav current={category} />
        <PageFrame className="md:pt-12">
          {row.products.length === 0 ? (
            <p className={cn(panelClass, "p-6")}>{t("empty")}</p>
          ) : (
            <ul className="grid grid-cols-2 items-stretch gap-4 lg:grid-cols-3 xl:grid-cols-4">
              {row.products.map((item) => (
                <li key={item.id} className="h-full">
                  <ProductCard
                    slug={item.slug}
                    name={item.name}
                    brand={item.brand}
                    imageUrl={item.imageUrl}
                    variants={item.variants.map((variant) => ({
                      priceCents: variant.priceCents,
                      stock: variant.stock,
                    }))}
                  />
                </li>
              ))}
            </ul>
          )}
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
