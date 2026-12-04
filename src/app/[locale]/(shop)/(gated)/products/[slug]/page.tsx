import { getLocale, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { AddToCart } from "@/components/shop/add-to-cart";
import { LoadingLabel } from "@/components/shop/loading-label";
import { getProductBySlug } from "@/server/catalog";

export const instant = false;

async function ProductDetails({ slug }: { slug: string }) {
  const locale = await getLocale();
  const product = await getProductBySlug(slug);
  if (!product) {
    notFound();
  }

  const description = locale === "en" ? product.descriptionEn : product.descriptionEs;

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-8 lg:grid-cols-2">
      <img
        src={product.imageUrl}
        alt={`${product.name} ${product.brand}`}
        className="aspect-[3/4] w-full rounded-lg border border-border bg-card object-contain"
      />
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">{product.brand}</p>
        <h1 className="text-3xl font-semibold">{product.name}</h1>
        <p className="text-base leading-relaxed">{description}</p>
        <AddToCart
          variants={product.variants.map((variant) => ({
            id: variant.id,
            sizeLabel: variant.sizeLabel,
            priceCents: variant.priceCents,
            stock: variant.stock,
          }))}
        />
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
