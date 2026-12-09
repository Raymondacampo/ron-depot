import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ImageForm } from "@/components/admin/image-form";
import { ProductForm } from "@/components/admin/product-form";
import { LoadingLabel } from "@/components/shop/loading-label";
import { getAdminProduct } from "@/server/catalog";

export const instant = false;

async function Editor({ id }: { id: string }) {
  const t = await getTranslations("Admin");
  const product = await getAdminProduct(id);
  if (!product) {
    notFound();
  }

  return (
    <div className="mx-auto grid w-full max-w-3xl gap-6 px-4 py-8">
      <h1 className="text-3xl font-semibold">{t("editProduct")}</h1>
      <ImageForm productId={product.id} imageUrl={product.imageUrl} alt={`${product.name} ${product.brand}`} />
      <ProductForm
        product={{
          id: product.id,
          slug: product.slug,
          categorySlug: product.category?.slug ?? "",
          isOnOffer: product.isOnOffer,
          offersOnly: product.offersOnly,
          brand: product.brand,
          name: product.name,
          descriptionEs: product.descriptionEs,
          descriptionEn: product.descriptionEn,
          isActive: product.isActive,
          variants: product.variants.map((variant) => ({
            id: variant.id,
            sizeLabel: variant.sizeLabel,
            price: (variant.priceCents / 100).toFixed(2),
            offerPrice: variant.offerPriceCents == null ? "" : (variant.offerPriceCents / 100).toFixed(2),
            stock: variant.stock,
            isActive: variant.isActive,
          })),
        }}
      />
    </div>
  );
}

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  return (
    <Suspense fallback={<div className="px-4 py-8"><LoadingLabel /></div>}>
      <Editor id={id} />
    </Suspense>
  );
}
