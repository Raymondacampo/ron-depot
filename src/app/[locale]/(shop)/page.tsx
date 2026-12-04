import { getTranslations, setRequestLocale } from "next-intl/server";

import { HeroSlider } from "@/components/shop/brand-hero";
import { CategoryTile } from "@/components/shop/category-tile";
import { StoreMap } from "@/components/shop/store-map";
import { CATEGORIES, STORES } from "@/lib/catalog";
import { Link } from "@/lib/i18n/navigation";

export const instant = false;

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Home");
  const categories = await getTranslations("Categories");
  const hours = await getTranslations("Hours");

  return (
    <div className="grid w-full">
      <h1 className="sr-only">Ron Depot</h1>
      <HeroSlider />
      <div className="relative isolate overflow-hidden bg-white text-white">
        {/* <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[#01062c] bg-[url('/brand/hero-mobile.jpg')] bg-size-[100%_auto] bg-top bg-repeat-y md:bg-[url('/brand/hero-desktop.jpg')]"
        /> */}
        <div className="relative mx-auto grid w-full max-w-6xl gap-10 px-4 py-4 md:py-10">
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
          <section className="grid gap-4 text-foreground">
            <h2 className="text-2xl font-semibold">{t("storesTitle")}</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {STORES.map((store) => (
                <article key={store.slug} className="rounded-lg border border-transparent bg-card p-4 text-card-foreground shadow-md md:border-border md:shadow-none">
                  <h3 className="font-anton text-2xl font-normal uppercase leading-tight tracking-wide text-foreground">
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
              <Link
                href="/location"
                className="inline-flex h-11 items-center font-medium text-foreground underline decoration-foreground/40 underline-offset-4 focus-visible:outline-ring"
              >
                {t("locationCta")}
              </Link>
              <Link
                href="/wholesale"
                className="inline-flex h-11 items-center font-medium text-foreground underline decoration-foreground/40 underline-offset-4 focus-visible:outline-ring"
              >
                {t("wholesaleCta")}
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
