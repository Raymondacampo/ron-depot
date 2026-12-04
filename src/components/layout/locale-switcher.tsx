"use client";

import { useLocale, useTranslations } from "next-intl";

import { usePathname, useRouter } from "@/lib/i18n/navigation";
import { routing, type Locale } from "@/lib/i18n/routing";

export function LocaleSwitcher({ variant = "bar" }: { variant?: "bar" | "panel" }) {
  const t = useTranslations("Nav");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const nextLocale: Locale = locale === "es" ? "en" : "es";

  return (
    <div
      className={
        variant === "panel"
          ? "mt-6 flex flex-col gap-2 border-t border-border px-4 pt-6"
          : "flex shrink-0 items-center gap-1"
      }
      role="group"
      aria-label={t("language")}
      data-locale-switch={variant === "panel" ? "" : undefined}
    >
      {variant === "panel" ? (
        <p className="text-sm font-medium text-muted-foreground">{t("language")}</p>
      ) : null}
      <div className={variant === "panel" ? "grid grid-cols-2 gap-2" : "contents"}>
        {routing.locales.map((item) => {
          const active = item === locale;
          const label = item === "en" ? t("switchToEnglish") : t("switchToSpanish");
          return (
            <button
              key={item}
              type="button"
              aria-pressed={active}
              className={
                variant === "panel"
                  ? `inline-flex min-h-14 items-center justify-center rounded-md px-4 text-lg font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                      active ? "bg-brand text-white" : "bg-muted text-foreground hover:bg-secondary"
                    }`
                  : `inline-flex h-11 items-center rounded-md px-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                      active ? "bg-brand text-white" : "text-white hover:bg-white/10"
                    }`
              }
              onClick={() => {
                if (!active) {
                  router.replace(pathname, { locale: item });
                }
              }}
            >
              {label}
            </button>
          );
        })}
      </div>
      <span className="sr-only">{nextLocale}</span>
    </div>
  );
}
