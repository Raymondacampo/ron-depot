import { getTranslations } from "next-intl/server";

import { LoadingScreenView } from "@/components/shop/loading-screen-view";

export default async function Loading() {
  const t = await getTranslations("States");
  return <LoadingScreenView label={t("loading")} />;
}
