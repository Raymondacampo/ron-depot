import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { AddToCart } from "@/components/shop/add-to-cart";
import { LoadingLabel } from "@/components/shop/loading-label";
import { PageFrame } from "@/components/shop/page-frame";
import { displayProductClass } from "@/components/shop/shop-styles";
import { resolvePrice } from "@/lib/money";
import { getProductBySlug } from "@/server/catalog";

export const instant = false;

async function ProductDetails({ slug, size }: { slug: string; size?: string }) {
  const locale = await getLocale();
  const categoryT = await getTranslations("Categories");
  const product = await getProductBySlug(slug);
  if (!product) {
    notFound();
  }

  const description = locale === "en" ? product.descriptionEn : product.descriptionEs;
  const categoryLabel = product.category
    ? categoryT(product.category.slug as Parameters<typeof categoryT>[0])
    : "";
  const initialSizeId = product.variants.some((variant) => variant.id === size) ? size : undefined;

  return (
    <PageFrame canvas className="gap-8 md:py-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start lg:gap-12">
        <img
          src={product.imageUrl}
          alt={`${product.name} ${product.brand}`}
          className="mx-auto max-h-72 w-auto max-w-full object-contain lg:mx-0 lg:aspect-[3/4] lg:max-h-[600px] lg:w-full lg:max-w-md"        />
        <div className="space-y-4">
          {/* <Link
            href={`/catalog/${product.category?.slug ?? ""}`}
            className="hidden h-11 items-center text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:inline-flex"
          >
            {categoryLabel}
          </Link> */}
          <p className="text-sm text-muted-foreground">{product.brand}</p>
          <h1 className={displayProductClass}>{product.name}</h1>
          <AddToCart
            description={description}
            productName={product.name}
            imageUrl={product.imageUrl}
            initialSizeId={initialSizeId}
            variants={product.variants.map((variant) => {
              const price = resolvePrice(product.isOnOffer, variant.priceCents, variant.offerPriceCents);
              return {
                id: variant.id,
                sizeLabel: variant.sizeLabel,
                priceCents: price.priceCents,
                compareAtCents: price.compareAtCents,
                stock: variant.stock,
              };
            })}
          />
        </div>
    </PageFrame>
  );
}

export default async function ProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<{ size?: string }>;
}) {
  const { locale, slug } = await params;
  const { size } = await searchParams;
  setRequestLocale(locale);

  return (
    <Suspense
      fallback={
        <PageFrame canvas>
          <LoadingLabel />
        </PageFrame>
      }
    >
      <ProductDetails slug={slug} size={size} />
    </Suspense>
  );
}
