"use client";

import { cn } from "cn";
import { useLocale, useTranslations } from "next-intl";

import { usePathname, useRouter } from "@/lib/i18n/navigation";
import { routing, type Locale } from "@/lib/i18n/routing";

const localeOrder = (["en", "es"] as const).filter((item): item is Locale =>
  routing.locales.includes(item),
);

export function LocaleSwitcher({ variant = "bar" }: { variant?: "bar" | "panel" }) {
  const t = useTranslations("Nav");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const panel = variant === "panel";

  return (
    <div
      className={
        panel
          ? "mt-6 flex items-center justify-end gap-1 border-t border-border px-2 pt-4"
          : "flex shrink-0 items-center"
      }
      role="group"
      aria-label={t("language")}
      data-locale-switch={panel ? "" : undefined}
    >
      {localeOrder.map((item) => {
        const active = item === locale;
        const name = item === "en" ? t("switchToEnglish") : t("switchToSpanish");
        return (
          <button
            key={item}
            type="button"
            aria-pressed={active}
            aria-label={name}
            className={cn(
              "inline-flex items-center justify-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-2",
              panel
                ? "min-h-14 min-w-14 px-3 focus-visible:outline-ring"
                : "h-11 min-w-11 px-1.5 focus-visible:outline-white",
              active
                ? panel
                  ? "font-anton text-2xl font-normal tracking-wide text-brand uppercase"
                  : "font-anton text-base font-normal tracking-wide text-brand uppercase"
                : panel
                  ? "text-2xl font-medium text-foreground hover:opacity-70"
                  : "text-sm font-medium text-white hover:opacity-70",
            )}
            onClick={() => {
              if (!active) router.replace(pathname, { locale: item });
            }}
          >
            {item === "en" ? "EN" : "ES"}
          </button>
        );
      })}
    </div>
  );
}
