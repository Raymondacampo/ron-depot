import { getTranslations, setRequestLocale } from "next-intl/server";

import { PageFrame } from "@/components/shop/page-frame";
import { introClass, pageTitleClass } from "@/components/shop/shop-styles";
import { Button } from "@/components/ui/button";
import { clearAgeAction } from "@/server/actions";

export const instant = false;

export default async function AgeRestrictedPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Age");

  return (
    <PageFrame>
      <div className={introClass}>
        <h1 className={pageTitleClass}>{t("blockedTitle")}</h1>
        <p className="text-muted-foreground">{t("blockedBody")}</p>
        <form action={clearAgeAction}>
          <Button type="submit" variant="outline">
            {t("changeAnswer")}
          </Button>
        </form>
      </div>
    </PageFrame>
  );
}
