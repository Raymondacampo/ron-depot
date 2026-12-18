import { cn } from "cn";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { PageFrame } from "@/components/shop/page-frame";
import { pageTitleClass } from "@/components/shop/shop-styles";
import { WholesaleAdminSignIn } from "@/components/shop/wholesale-admin-sign-in";

export const instant = false;

export default async function WholesalePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Wholesale");

  return (
    <PageFrame width="form">
      <h1 className={cn(pageTitleClass, "mb-2")}>{t("title")}</h1>
      <p className="mb-6 text-muted-foreground">{t("lead")}</p>
      <WholesaleAdminSignIn />
    </PageFrame>
  );
}
