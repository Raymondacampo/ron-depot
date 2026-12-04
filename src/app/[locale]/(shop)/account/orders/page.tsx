import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";

import { LoadingLabel } from "@/components/shop/loading-label";
import { getCurrentSession } from "@/lib/auth/session";
import { formatOrderDate, shortOrderId } from "@/lib/format";
import { Link } from "@/lib/i18n/navigation";
import { redirectTo } from "@/lib/redirect";
import { formatDop } from "@/lib/money";
import { listOrdersForUser } from "@/server/orders";

export const instant = false;

async function OrdersList({ locale }: { locale: string }) {
  const t = await getTranslations("Orders");
  const nav = await getTranslations("Nav");
  const session = await getCurrentSession();
  if (!session) {
    redirectTo("/sign-in?next=/account/orders", locale);
  }

  const orders = await listOrdersForUser(session.user.id);

  return (
    <div className="mx-auto grid w-full max-w-4xl gap-6 px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-3xl font-semibold">{t("historyTitle")}</h1>
        <Link href="/account/buy-again" className="inline-flex h-11 items-center font-medium text-primary">
          {nav("buyAgain")}
        </Link>
      </div>
      {orders.length === 0 ? (
        <p className="rounded-lg border border-border bg-card p-6">{t("empty")}</p>
      ) : (
        <ul className="grid gap-3">
          {orders.map((order) => (
            <li key={order.id} className="rounded-lg border border-border bg-card p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">{shortOrderId(order.id)}</p>
                  <p className="text-sm text-muted-foreground">{formatOrderDate(order.createdAt, locale)}</p>
                  <p className="mt-1 text-sm">
                    {t("status")}: {t(order.status)}
                  </p>
                  <p className="text-sm">
                    {order.store.address}, {order.store.city}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{formatDop(order.subtotalCents)}</p>
                  <Link href={`/account/orders/${order.id}`} className="mt-2 inline-flex h-11 items-center text-sm font-medium text-primary">
                    {t("detail")}
                  </Link>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default async function AccountOrdersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <Suspense fallback={<div className="mx-auto max-w-4xl px-4 py-8"><LoadingLabel /></div>}>
      <OrdersList locale={locale} />
    </Suspense>
  );
}
