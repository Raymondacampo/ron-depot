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
            <p className="text-sm text-muted-foreground">{store.name}</p>
            <h2 className="mt-1 font-anton text-2xl font-normal uppercase leading-tight tracking-wide text-foreground">
              {store.address}
            </h2>
            <p className="mt-2">{store.city}</p>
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
