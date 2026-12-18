"use client";

import { useTranslations } from "next-intl";

import { LoadingScreenView } from "@/components/shop/loading-screen-view";

export function LoadingScreen({
  fading = false,
  boot = false,
}: {
  fading?: boolean;
  boot?: boolean;
}) {
  const t = useTranslations("States");
  return <LoadingScreenView label={t("loading")} fading={fading} boot={boot} />;
}
