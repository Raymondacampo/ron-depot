import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";

import { SignUpForm } from "@/components/shop/auth-forms";
import { LoadingLabel } from "@/components/shop/loading-label";
import { safeInternalPath } from "@/lib/paths";

export const instant = false;

async function SignUp({ nextPath }: { nextPath: string }) {
  const t = await getTranslations("Auth");
  return (
    <div className="mx-auto w-full max-w-md px-4 py-10">
      <h1 className="mb-6 text-3xl font-semibold">{t("signUpTitle")}</h1>
      <SignUpForm nextPath={nextPath} />
    </div>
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
    <Suspense fallback={<div className="mx-auto max-w-md px-4 py-10"><LoadingLabel /></div>}>
      <SignUp nextPath={safeInternalPath(query.next, "/account/orders")} />
    </Suspense>
  );
}
