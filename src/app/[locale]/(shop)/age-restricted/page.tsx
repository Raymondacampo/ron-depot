import { getTranslations, setRequestLocale } from "next-intl/server";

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
    <div className="mx-auto w-full max-w-2xl px-4 py-16">
      <h1 className="text-3xl font-semibold">{t("blockedTitle")}</h1>
      <p className="mt-3 text-muted-foreground">{t("blockedBody")}</p>
      <form action={clearAgeAction} className="mt-6">
        <Button type="submit" variant="outline">
          {t("changeAnswer")}
        </Button>
      </form>
    </div>
  );
}
