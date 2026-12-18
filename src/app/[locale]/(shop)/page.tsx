import { getTranslations, setRequestLocale } from "next-intl/server";

import { HeroSlider } from "@/components/shop/brand-hero";
import { CategoryTile } from "@/components/shop/category-tile";
import { OffersBand } from "@/components/shop/offers-band";
import { PageFrame } from "@/components/shop/page-frame";
import { displayBandClass, displayLabelClass, storeCardClass, textLinkClass } from "@/components/shop/shop-styles";
import { StoreMap } from "@/components/shop/store-map";
import { StorePhone } from "@/components/shop/store-phone";
import { CATEGORIES, OFFERS_SLUG, STORES } from "@/lib/catalog";
import { Link } from "@/lib/i18n/navigation";
import { listOfferProducts } from "@/server/catalog";
import { cn } from "cn";

export const instant = false;

function StoresBandTitle({ text }: { text: string }) {
  const lines = text.split("\n");
  if (lines.length < 2) {
    return text;
  }

  return (
    <>
      {lines[0]}
      <span className="max-md:hidden"> </span>
      <br className="md:hidden" />
      {lines[1]}
    </>
  );
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, categories, hours, offers] = await Promise.all([
    getTranslations("Home"),
    getTranslations("Categories"),
    getTranslations("Hours"),
    listOfferProducts(),
  ]);

  return (
    <div className="grid w-full">
      <h1 className="sr-only">Ron Depot</h1>
      <HeroSlider />
      <div className="relative isolate overflow-hidden bg-white text-foreground">
        {/* <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[#01062c] bg-[url('/brand/hero-mobile.jpg')] bg-size-[100%_auto] bg-top bg-repeat-y md:bg-[url('/brand/hero-desktop.jpg')]"
        /> */}
        <PageFrame className="relative py-4 md:pt-10 md:pb-6">
          <section>
            {/* <h2 className="text-2xl font-semibold">{t("categoriesTitle")}</h2> */}
            <ul className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
              {CATEGORIES.map((category) => (
                <li key={category.slug}>
                  <CategoryTile slug={category.slug} label={categories(category.slug)} />
                </li>
              ))}
            </ul>
          </section>
        </PageFrame>
        <OffersBand
          title={categories(OFFERS_SLUG)}
          loadMore={t("loadMore")}
          cta={t("offersCta")}
          products={offers}
        />
        <header className="bg-brand">
          <div className="mx-auto w-full max-w-6xl px-4 py-5 md:py-7">
            <h2 className={displayBandClass}>
              <StoresBandTitle text={t("storesTitle")} />
            </h2>
          </div>
        </header>
        <PageFrame className="relative gap-10 pt-6 pb-4 md:pt-8 md:pb-10">
          <section className="grid gap-4">
            <div className="grid gap-4 md:grid-cols-2">
              {STORES.map((store) => (
                <article key={store.slug} className={storeCardClass}>
                  <div className="flex items-center justify-between gap-3">
                    <h3 className={cn(displayLabelClass, "min-w-0 text-2xl")}>
                      {store.address}
                    </h3>
                    <StorePhone
                      phone={store.phone}
                      display={store.phoneDisplay}
                      className="hidden md:inline-flex"
                    />
                  </div>
                  <ul className="mt-2 space-y-0.5 text-sm text-muted-foreground">
                    <li>
                      {hours("weekdays")}: {hours("weekdayHours")}
                    </li>
                    <li>
                      {hours("sunday")}: {hours("sundayHours")}
                    </li>
                  </ul>
                  <StorePhone
                    phone={store.phone}
                    display={store.phoneDisplay}
                    className="mt-2 md:hidden"
                  />
                  <div className="mt-4">
                    <StoreMap name={store.name} latitude={store.latitude} longitude={store.longitude} />
                  </div>
                </article>
              ))}
            </div>
            <div className="flex flex-wrap gap-4">
              <Link href="/location" className={textLinkClass}>
                {t("locationCta")}
              </Link>
              <Link href="/wholesale" className={textLinkClass}>
                {t("wholesaleCta")}
              </Link>
            </div>
          </section>
        </PageFrame>
      </div>
    </div>
  );
}
