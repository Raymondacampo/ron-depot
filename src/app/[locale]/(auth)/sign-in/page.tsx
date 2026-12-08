import { cn } from "cn";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";

import { SignInForm } from "@/components/shop/auth-forms";
import { LoadingLabel } from "@/components/shop/loading-label";
import { PageFrame } from "@/components/shop/page-frame";
import { pageTitleClass } from "@/components/shop/shop-styles";
import { safeInternalPath } from "@/lib/paths";

export const instant = false;

async function SignIn({ nextPath }: { nextPath: string }) {
  const t = await getTranslations("Auth");
  return (
    <PageFrame width="form">
      <h1 className={cn(pageTitleClass, "mb-6")}>{t("signInTitle")}</h1>
      <SignInForm nextPath={nextPath} />
    </PageFrame>
  );
}

export default async function SignInPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ next?: string }>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  setRequestLocale(locale);

  return (
    <Suspense fallback={<PageFrame width="form"><LoadingLabel /></PageFrame>}>
      <SignIn nextPath={safeInternalPath(query.next, "/account/orders")} />
    </Suspense>
  );
}
