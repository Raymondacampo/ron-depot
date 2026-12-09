import { getTranslations, setRequestLocale } from "next-intl/server";

import { HeroSlider } from "@/components/shop/brand-hero";
import { CategoryTile } from "@/components/shop/category-tile";
import { OffersBand } from "@/components/shop/offers-band";
import { PageFrame } from "@/components/shop/page-frame";
import { displayLabelClass, sectionTitleClass, storeCardClass, textLinkClass } from "@/components/shop/shop-styles";
import { StoreMap } from "@/components/shop/store-map";
import { CATEGORIES, OFFERS_SLUG, STORES } from "@/lib/catalog";
import { Link } from "@/lib/i18n/navigation";
import { cn } from "cn";

export const instant = false;

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, categories, taglines, hours] = await Promise.all([
    getTranslations("Home"),
    getTranslations("Categories"),
    getTranslations("CategoryTaglines"),
    getTranslations("Hours"),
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
        <OffersBand title={categories(OFFERS_SLUG)} tagline={taglines(OFFERS_SLUG)} cta={t("offersCta")} />
        <PageFrame className="relative gap-10 py-4 md:py-10">
          <section className="grid gap-4">
            <h2 className={sectionTitleClass}>{t("storesTitle")}</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {STORES.map((store) => (
                <article key={store.slug} className={storeCardClass}>
                  <h3 className={cn(displayLabelClass, "text-2xl")}>
                    {store.address}
                  </h3>
                  <ul className="mt-2 space-y-0.5 text-sm text-muted-foreground">
                    <li>
                      {hours("weekdays")}: {hours("weekdayHours")}
                    </li>
                    <li>
                      {hours("sunday")}: {hours("sundayHours")}
                    </li>
                  </ul>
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
