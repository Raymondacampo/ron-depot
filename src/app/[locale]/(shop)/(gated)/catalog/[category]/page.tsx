import { getTranslations, setRequestLocale } from "next-intl/server";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { CategoryIcon } from "@/components/shop/category-icon";
import { ProductCard } from "@/components/shop/product-card";
import { LoadingLabel } from "@/components/shop/loading-label";
import { getCategoryImageUrl, isCategorySlug } from "@/lib/catalog";
import { getCategoryWithProducts } from "@/server/catalog";

export const instant = false;

async function CatalogResults({ category }: { category: string }) {
  const t = await getTranslations("Catalog");
  const labels = await getTranslations("Categories");
  if (!isCategorySlug(category)) {
    notFound();
  }

  const row = await getCategoryWithProducts(category);
  if (!row) {
    notFound();
  }

  const imageUrl = getCategoryImageUrl(category);
  const title = labels(category);

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-8">
      {imageUrl ? (
        <div className="relative overflow-hidden rounded-2xl">
          <div className="relative aspect-[2/1] min-h-40 w-full">
            <Image
              src={imageUrl}
              alt=""
              fill
              sizes="(min-width: 1152px) 1152px, 100vw"
              className="object-cover object-center"
              priority
            />
          </div>
          <h1 className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent px-4 pb-4 pt-16 text-3xl font-semibold text-white">
            {title}
          </h1>
        </div>
      ) : (
        <h1 className="flex items-center gap-3 text-3xl font-semibold">
          <CategoryIcon slug={category} className="size-8 shrink-0 text-primary" />
          {title}
        </h1>
      )}
      {row.products.length === 0 ? (
        <p className="rounded-lg border border-border bg-card p-6">{t("empty")}</p>
      ) : (
        <ul className="grid gap-4 grid-cols-2 lg:grid-cols-3">
          {row.products.map((item) => (
            <li key={item.id}>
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
        <div className="mx-auto max-w-6xl px-4 py-8">
          <LoadingLabel />
        </div>
      }
    >
      <CatalogResults category={category} />
    </Suspense>
  );
}
