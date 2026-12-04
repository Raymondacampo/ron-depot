"use client";

import { useTranslations } from "next-intl";

export function LoadingLabel() {
  const t = useTranslations("States");
  return <p className="text-muted-foreground">{t("loading")}</p>;
}
