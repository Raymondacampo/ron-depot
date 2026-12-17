import { cn } from "cn";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { HoursList } from "@/components/shop/hours-list";
import { PageFrame } from "@/components/shop/page-frame";
import { displayBannerClass, displayLabelClass, displayRibbonClass, storeCardClass } from "@/components/shop/shop-styles";
import { StoreMap } from "@/components/shop/store-map";
import { StorePhone } from "@/components/shop/store-phone";
import { STORES } from "@/lib/catalog";

export const instant = false;

export default async function LocationPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Location");

  return (
    <>
      <header className="bg-stage">
        <div className="mx-auto w-full max-w-6xl px-4 py-10 md:py-16">
          <h1 className={displayBannerClass}>{t("title")}</h1>
          <p className={displayRibbonClass}>{t("ribbon")}</p>
        </div>
      </header>
      <PageFrame>
        <div className="grid gap-4 md:grid-cols-2">
          {STORES.map((store) => (
            <article key={store.slug} className={storeCardClass}>
              <p className="text-sm text-muted-foreground">{store.name}</p>
              <div className="mt-1 flex items-center justify-between gap-3">
                <h2 className={cn(displayLabelClass, "min-w-0 text-2xl")}>
                  {store.address}
                </h2>
                <StorePhone
                  phone={store.phone}
                  display={store.phoneDisplay}
                  className="hidden md:inline-flex"
                />
              </div>
              <p className="mt-2">{store.city}</p>
              <div className="mt-4 md:hidden">
                <HoursList />
              </div>
              <StorePhone
                phone={store.phone}
                display={store.phoneDisplay}
                className="mt-2 md:hidden"
              />
              <div className="mt-4">
                <StoreMap name={store.name} latitude={store.latitude} longitude={store.longitude} />
              </div>
              <div className="mt-4 hidden md:block">
                <HoursList />
              </div>
            </article>
          ))}
        </div>
      </PageFrame>
    </>
  );
}
