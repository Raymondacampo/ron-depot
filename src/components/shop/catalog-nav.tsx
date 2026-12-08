import { getTranslations } from "next-intl/server";

import { CATEGORIES, type CategorySlug } from "@/lib/catalog";
import { Link } from "@/lib/i18n/navigation";

const linkClassName =
  "relative inline-flex whitespace-nowrap pb-1.5 font-anton text-lg font-normal uppercase leading-none tracking-wide text-foreground transition-colors duration-150 hover:text-brand focus-visible:text-brand focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring motion-reduce:transition-none aria-[current=page]:text-brand lg:text-xl after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:bg-brand after:opacity-0 aria-[current=page]:after:opacity-100";

export async function CatalogNav({ current }: { current: CategorySlug }) {
  const [labels, t] = await Promise.all([
    getTranslations("Categories"),
    getTranslations("Catalog"),
  ]);

  return (
    <nav aria-label={t("nav")} className="hidden bg-white md:block">
      <div className="overflow-x-auto">
        <ul className="mx-auto flex w-max min-w-full items-center justify-center gap-6 px-4 py-4 lg:gap-8 lg:py-5">
          {CATEGORIES.map((category) => {
            const isCurrent = category.slug === current;

            return (
              <li key={category.slug} className="shrink-0">
                <Link
                  href={`/catalog/${category.slug}`}
                  aria-current={isCurrent ? "page" : undefined}
                  className={linkClassName}
                >
                  {labels(category.slug)}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
