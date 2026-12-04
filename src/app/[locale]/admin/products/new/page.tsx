import { getTranslations, setRequestLocale } from "next-intl/server";

import { ProductForm } from "@/components/admin/product-form";

export const instant = false;

export default async function NewProductPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Admin");

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <h1 className="mb-6 text-3xl font-semibold">{t("newProduct")}</h1>
      <ProductForm />
    </div>
  );
}
