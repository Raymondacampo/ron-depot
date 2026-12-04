"use client";

import { useTranslations } from "next-intl";

export function HoursList() {
  const t = useTranslations("Hours");

  return (
    <div>
      <h3 className="font-semibold">{t("title")}</h3>
      <ul className="mt-2 space-y-1 text-sm">
        <li>
          <span className="font-medium">{t("weekdays")}:</span> {t("weekdayHours")}
        </li>
        <li>
          <span className="font-medium">{t("sunday")}:</span> {t("sundayHours")}
        </li>
      </ul>
      <p className="mt-2 text-sm text-muted-foreground">{t("timezone")}</p>
    </div>
  );
}
