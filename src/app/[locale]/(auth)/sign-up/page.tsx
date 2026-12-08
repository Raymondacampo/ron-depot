import { cn } from "cn";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";

import { SignUpForm } from "@/components/shop/auth-forms";
import { LoadingLabel } from "@/components/shop/loading-label";
import { PageFrame } from "@/components/shop/page-frame";
import { pageTitleClass } from "@/components/shop/shop-styles";
import { safeInternalPath } from "@/lib/paths";

export const instant = false;

async function SignUp({ nextPath }: { nextPath: string }) {
  const t = await getTranslations("Auth");
  return (
    <PageFrame width="form">
      <h1 className={cn(pageTitleClass, "mb-6")}>{t("signUpTitle")}</h1>
      <SignUpForm nextPath={nextPath} />
    </PageFrame>
  );
}

export default async function SignUpPage({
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
      <SignUp nextPath={safeInternalPath(query.next, "/account/orders")} />
    </Suspense>
  );
}
