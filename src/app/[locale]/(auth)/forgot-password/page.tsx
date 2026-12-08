import { cn } from "cn";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { ForgotPasswordForm } from "@/components/shop/auth-forms";
import { PageFrame } from "@/components/shop/page-frame";
import { pageTitleClass } from "@/components/shop/shop-styles";

export const instant = false;

export default async function ForgotPasswordPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Auth");

  return (
    <PageFrame width="form">
      <h1 className={cn(pageTitleClass, "mb-6")}>{t("forgotTitle")}</h1>
      <ForgotPasswordForm />
    </PageFrame>
  );
}
