import { getTranslations, setRequestLocale } from "next-intl/server";

import { HoursList } from "@/components/shop/hours-list";
import { StoreMap } from "@/components/shop/store-map";
import { STORES } from "@/lib/catalog";

export const instant = false;

export default async function LocationPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Location");

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-8">
      <div className="max-w-2xl space-y-2">
        <h1 className="text-3xl font-semibold">{t("title")}</h1>
        <p>{t("body")}</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {STORES.map((store) => (
          <article key={store.slug} className="rounded-lg border border-border bg-card p-4">
            <h2 className="text-xl font-semibold">{store.name}</h2>
            <p className="mt-2">{store.address}</p>
            <p>{store.city}</p>
            <div className="mt-4">
              <StoreMap name={store.name} latitude={store.latitude} longitude={store.longitude} />
            </div>
            <div className="mt-4">
              <HoursList />
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
