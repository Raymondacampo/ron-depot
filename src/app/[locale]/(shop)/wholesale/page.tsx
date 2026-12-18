import { cn } from "cn";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { HoursList } from "@/components/shop/hours-list";
import { PageFrame } from "@/components/shop/page-frame";
import { displayLabelClass, introClass, pageTitleClass, storeCardClass, textLinkPrimaryClass } from "@/components/shop/shop-styles";
import { StoreMap } from "@/components/shop/store-map";
import { StorePhone } from "@/components/shop/store-phone";
import { STORES } from "@/lib/catalog";

export const instant = false;

export default async function WholesalePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Wholesale");

  return (
    <PageFrame>
      <div className={introClass}>
        <h1 className={pageTitleClass}>{t("title")}</h1>
        <p className="text-lg">{t("lead")}</p>
        <p>{t("visit")}</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {STORES.map((store) => (
          <article key={store.slug} className={storeCardClass}>
            <div className="flex items-center justify-between gap-3">
              <h2 className={cn(displayLabelClass, "min-w-0 text-2xl")}>
                {store.address}
              </h2>
              <StorePhone
                phone={store.phone}
                display={store.phoneDisplay}
                className="hidden md:inline-flex"
              />
            </div>
            <p>{store.city}</p>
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
      <a href="https://instagram.com/rondepot" className={textLinkPrimaryClass}>
        {t("instagram")}
      </a>
    </PageFrame>
  );
}
