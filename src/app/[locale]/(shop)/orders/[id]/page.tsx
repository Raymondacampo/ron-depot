import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ClearCart } from "@/components/shop/clear-cart";
import { LoadingLabel } from "@/components/shop/loading-label";
import { PageFrame } from "@/components/shop/page-frame";
import { OrderSummary } from "@/components/shop/order-summary";
import { getCurrentSession } from "@/lib/auth/session";
import { redirectTo } from "@/lib/redirect";
import { getOrderForUser } from "@/server/orders";

export const instant = false;

async function Confirmation({
  id,
  locale,
  placed,
}: {
  id: string;
  locale: string;
  placed: boolean;
}) {
  const t = await getTranslations("Orders");
  const session = await getCurrentSession();
  if (!session) {
    redirectTo(`/sign-in?next=/orders/${id}`, locale);
  }

  const order = await getOrderForUser(id, session.user.id, session.user.role === "admin");
  if (!order) {
    notFound();
  }

  return (
    <PageFrame>
      {placed ? <ClearCart /> : null}
      <p className="mb-4 text-muted-foreground">{t("confirmationBody")}</p>
      <OrderSummary order={order} locale={locale} heading={t("confirmationTitle")} />
    </PageFrame>
  );
}

export default async function ConfirmationPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; id: string }>;
  searchParams: Promise<{ placed?: string }>;
}) {
  const { locale, id } = await params;
  const { placed } = await searchParams;
  setRequestLocale(locale);

  return (
    <Suspense
      fallback={
        <PageFrame>
          <LoadingLabel />
        </PageFrame>
      }
    >
      <Confirmation id={id} locale={locale} placed={placed === "1"} />
    </Suspense>
  );
}
