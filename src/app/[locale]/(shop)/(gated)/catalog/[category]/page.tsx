import { getTranslations, setRequestLocale } from "next-intl/server";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { CatalogNav } from "@/components/shop/catalog-nav";
import { ProductCard } from "@/components/shop/product-card";
import { LoadingLabel } from "@/components/shop/loading-label";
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
          <div className="absolute inset-0 bg-[#01062c]" />
        )}
        <div className="pointer-events-none absolute inset-0 bg-black/30" aria-hidden="true" />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/80 from-10% via-black/50 via-40% to-black/40"
          aria-hidden="true"
        />
        <div className="relative flex h-full items-center">
          <div className="mx-auto w-full max-w-6xl px-4">
            <h1 className="font-anton text-5xl font-normal uppercase leading-none tracking-wide text-white md:text-7xl">
              {title}
            </h1>
            <p className="mt-2 -ml-4 inline-block max-w-[calc(100%+1rem)] bg-brand py-1 pl-4 pr-2.5 font-anton text-2xl font-normal uppercase leading-none tracking-wide text-white md:ml-0 md:max-w-full md:px-3 md:py-1.5 md:text-5xl">
              {tagline}
            </p>
          </div>
        </div>
      </header>
      <div className="flex-1 bg-white">
        <CatalogNav current={category} />
        <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-8 md:pt-12">
          {row.products.length === 0 ? (
            <p className="rounded-lg border border-border bg-card p-6">{t("empty")}</p>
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
        </div>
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
        <div className="flex-1 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-8">
            <LoadingLabel />
          </div>
        </div>
      }
    >
      <CatalogResults category={category} />
    </Suspense>
  );
}
