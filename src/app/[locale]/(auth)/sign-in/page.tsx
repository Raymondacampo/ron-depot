import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";

import { SignInForm } from "@/components/shop/auth-forms";
import { LoadingLabel } from "@/components/shop/loading-label";
import { safeInternalPath } from "@/lib/paths";

export const instant = false;

async function SignIn({ nextPath }: { nextPath: string }) {
  const t = await getTranslations("Auth");
  return (
    <div className="mx-auto w-full max-w-md px-4 py-10">
      <h1 className="mb-6 text-3xl font-semibold">{t("signInTitle")}</h1>
      <SignInForm nextPath={nextPath} />
    </div>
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
    <Suspense fallback={<div className="mx-auto max-w-md px-4 py-10"><LoadingLabel /></div>}>
      <SignIn nextPath={safeInternalPath(query.next, "/account/orders")} />
    </Suspense>
  );
}
