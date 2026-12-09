import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";

import { LoadingLabel } from "@/components/shop/loading-label";
import { Link } from "@/lib/i18n/navigation";
import { listAdminProducts } from "@/server/catalog";

export const instant = false;

async function ProductTable() {
  const t = await getTranslations("Admin");
  const categories = await getTranslations("Categories");
  const products = await listAdminProducts();

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-4 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold">{t("products")}</h1>
        <Link href="/admin/products/new" className="inline-flex h-11 items-center rounded-lg bg-primary px-4 font-medium text-primary-foreground">
          {t("newProduct")}
        </Link>
      </div>
      {products.length === 0 ? (
        <p className="rounded-lg border border-border bg-card p-6">{t("emptyProducts")}</p>
      ) : (
        <ul className="divide-y divide-border rounded-lg border border-border bg-card">
          {products.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
              <div>
                <p className="font-medium">{item.name}</p>
                <p className="text-sm text-muted-foreground">
                  {item.brand} · {item.category ? categories(item.category.slug as "ron") : t("offersOnly")} · {item.variants.reduce((sum, variant) => sum + variant.stock, 0)}
                </p>
              </div>
              <Link href={`/admin/products/${item.id}`} className="inline-flex h-11 items-center font-medium text-primary">
                {t("editProduct")}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default async function AdminProductsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <Suspense fallback={<div className="px-4 py-8"><LoadingLabel /></div>}>
      <ProductTable />
    </Suspense>
  );
}
