import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { AddToCart } from "@/components/shop/add-to-cart";
import { LoadingLabel } from "@/components/shop/loading-label";
import { Link } from "@/lib/i18n/navigation";
import { getProductBySlug } from "@/server/catalog";

export const instant = false;

async function ProductDetails({ slug }: { slug: string }) {
  const locale = await getLocale();
  const categoryT = await getTranslations("Categories");
  const product = await getProductBySlug(slug);
  if (!product) {
    notFound();
  }

  const description = locale === "en" ? product.descriptionEn : product.descriptionEs;
  const categoryLabel = categoryT(product.category.slug as Parameters<typeof categoryT>[0]);

  return (
    <div className="flex-1 bg-white">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-8 md:py-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start lg:gap-12">
        <img
          src={product.imageUrl}
          alt={`${product.name} ${product.brand}`}
          className="mx-auto max-h-72 w-auto max-w-full object-contain lg:mx-0 lg:aspect-[3/4] lg:max-h-[600px] lg:w-full lg:max-w-md"        />
        <div className="space-y-4">
          {/* <Link
            href={`/catalog/${product.category.slug}`}
            className="hidden h-11 items-center text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:inline-flex"
          >
            {categoryLabel}
          </Link> */}
          <p className="text-sm text-muted-foreground">{product.brand}</p>
          <h1 className="font-anton text-4xl font-normal uppercase leading-none tracking-wide text-foreground md:text-5xl">
            {product.name}
          </h1>
          <AddToCart
            description={description}
            variants={product.variants.map((variant) => ({
              id: variant.id,
              sizeLabel: variant.sizeLabel,
              priceCents: variant.priceCents,
              stock: variant.stock,
            }))}
          />
        </div>
      </div>
    </div>
  );
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-8">
          <LoadingLabel />
        </div>
      }
    >
      <ProductDetails slug={slug} />
    </Suspense>
  );
}
