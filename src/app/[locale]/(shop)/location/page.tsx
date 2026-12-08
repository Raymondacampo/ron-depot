import { cn } from "cn";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { HoursList } from "@/components/shop/hours-list";
import { PageFrame } from "@/components/shop/page-frame";
import { displayLabelClass, introClass, pageTitleClass, storeCardClass } from "@/components/shop/shop-styles";
import { StoreMap } from "@/components/shop/store-map";
import { STORES } from "@/lib/catalog";

export const instant = false;

export default async function LocationPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Location");

  return (
    <PageFrame>
      <div className={introClass}>
        <h1 className={pageTitleClass}>{t("title")}</h1>
        <p>{t("body")}</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {STORES.map((store) => (
          <article key={store.slug} className={storeCardClass}>
            <p className="text-sm text-muted-foreground">{store.name}</p>
            <h2 className={cn(displayLabelClass, "mt-1 text-2xl")}>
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
    </PageFrame>
  );
}
