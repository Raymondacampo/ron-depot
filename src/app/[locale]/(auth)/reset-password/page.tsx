import { cn } from "cn";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";

import { ResetPasswordForm } from "@/components/shop/auth-forms";
import { LoadingScreen } from "@/components/shop/loading-screen";
import { PageFrame } from "@/components/shop/page-frame";
import { pageTitleClass } from "@/components/shop/shop-styles";

export const instant = false;

async function Reset({ token }: { token: string }) {
  const t = await getTranslations("Auth");
  return (
    <PageFrame width="form">
      <h1 className={cn(pageTitleClass, "mb-6")}>{t("resetTitle")}</h1>
      {token ? <ResetPasswordForm token={token} /> : <p role="alert">{t("invalidToken")}</p>}
    </PageFrame>
  );
}

export default async function ResetPasswordPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ token?: string; error?: string }>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  setRequestLocale(locale);

  return (
    <Suspense fallback={<LoadingScreen />}>
      <Reset token={query.error ? "" : (query.token ?? "")} />
    </Suspense>
  );
}
