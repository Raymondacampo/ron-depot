import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";

import { LoadingLabel } from "@/components/shop/loading-label";
import { formatOrderDate, shortOrderId } from "@/lib/format";
import { Link } from "@/lib/i18n/navigation";
import { formatDop } from "@/lib/money";
import { listAllOrders } from "@/server/orders";

export const instant = false;

async function OrdersTable({ locale }: { locale: string }) {
  const t = await getTranslations("Admin");
  const ordersT = await getTranslations("Orders");
  const orders = await listAllOrders();

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-4 px-4 py-8">
      <h1 className="text-3xl font-semibold">{t("orders")}</h1>
      {orders.length === 0 ? (
        <p className="rounded-lg border border-border bg-card p-6">{t("emptyOrders")}</p>
      ) : (
        <ul className="divide-y divide-border rounded-lg border border-border bg-card">
          {orders.map((order) => (
            <li key={order.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
              <div>
                <p className="font-medium">{shortOrderId(order.id)}</p>
                <p className="text-sm text-muted-foreground">
                  {order.user.email} · {formatOrderDate(order.createdAt, locale)} · {ordersT(order.status)}
                </p>
              </div>
              <div className="text-right">
                <p>{formatDop(order.subtotalCents)}</p>
                <Link href={`/admin/orders/${order.id}`} className="inline-flex h-11 items-center font-medium text-primary">
                  {ordersT("detail")}
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default async function AdminOrdersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <Suspense fallback={<div className="px-4 py-8"><LoadingLabel /></div>}>
      <OrdersTable locale={locale} />
    </Suspense>
  );
}
