import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { LoadingLabel } from "@/components/shop/loading-label";
import { PageFrame } from "@/components/shop/page-frame";
import { OrderSummary } from "@/components/shop/order-summary";
import { getCurrentSession } from "@/lib/auth/session";
import { redirectTo } from "@/lib/redirect";
import { getOrderForUser } from "@/server/orders";

export const instant = false;

async function Detail({ id, locale }: { id: string; locale: string }) {
  const session = await getCurrentSession();
  if (!session) {
    redirectTo(`/sign-in?next=/account/orders/${id}`, locale);
  }
  const order = await getOrderForUser(id, session.user.id, session.user.role === "admin");
  if (!order) {
    notFound();
  }

  return (
    <PageFrame>
      <OrderSummary order={order} locale={locale} />
    </PageFrame>
  );
}

export default async function AccountOrderPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);

  return (
    <Suspense fallback={<PageFrame><LoadingLabel /></PageFrame>}>
      <Detail id={id} locale={locale} />
    </Suspense>
  );
}
