import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";

import { ResetPasswordForm } from "@/components/shop/auth-forms";
import { LoadingLabel } from "@/components/shop/loading-label";

export const instant = false;

async function Reset({ token }: { token: string }) {
  const t = await getTranslations("Auth");
  return (
    <div className="mx-auto w-full max-w-md px-4 py-10">
      <h1 className="mb-6 text-3xl font-semibold">{t("resetTitle")}</h1>
      {token ? <ResetPasswordForm token={token} /> : <p role="alert">{t("invalidToken")}</p>}
    </div>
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
    <Suspense fallback={<div className="mx-auto max-w-md px-4 py-10"><LoadingLabel /></div>}>
      <Reset token={query.error ? "" : (query.token ?? "")} />
    </Suspense>
  );
}
