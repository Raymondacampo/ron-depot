import { getTranslations, setRequestLocale } from "next-intl/server";

import { HoursList } from "@/components/shop/hours-list";
import { StoreMap } from "@/components/shop/store-map";
import { STORES } from "@/lib/catalog";

export const instant = false;

export default async function WholesalePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Wholesale");

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-8">
      <div className="max-w-2xl space-y-3">
        <p className="text-sm font-semibold text-brand">Cash & Carry</p>
        <h1 className="text-3xl font-semibold">{t("title")}</h1>
        <p className="text-lg">{t("lead")}</p>
        <p>{t("visit")}</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {STORES.map((store) => (
          <article key={store.slug} className="rounded-lg border border-brand/40 bg-card p-4">
            <h2 className="font-anton text-2xl font-normal uppercase leading-tight tracking-wide text-foreground">
              {store.address}
            </h2>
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
      <a
        href="https://instagram.com/rondepot"
        className="inline-flex h-11 items-center font-medium text-primary"
      >
        {t("instagram")}
      </a>
    </div>
  );
}
