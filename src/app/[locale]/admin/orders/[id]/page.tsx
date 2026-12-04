import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Button } from "@/components/ui/button";
import { LoadingLabel } from "@/components/shop/loading-label";
import { OrderSummary } from "@/components/shop/order-summary";
import { getOrderForUser } from "@/server/orders";
import { updateOrderStatusAction } from "@/server/actions";

export const instant = false;

async function OrderEditor({ id, locale }: { id: string; locale: string }) {
  const t = await getTranslations("Admin");
  const order = await getOrderForUser(id, "", true);
  if (!order) {
    notFound();
  }

  const actions =
    order.status === "placed"
      ? [
          { status: "ready_for_pickup", label: t("markReady") },
          { status: "cancelled", label: t("cancel") },
        ]
      : order.status === "ready_for_pickup"
        ? [
            { status: "picked_up", label: t("markPickedUp") },
            { status: "cancelled", label: t("cancel") },
          ]
        : [];

  return (
    <div className="mx-auto grid w-full max-w-3xl gap-6 px-4 py-8">
      <p className="text-sm text-muted-foreground">
        {t("customer")}: {order.user.name} · {order.user.email}
      </p>
      <OrderSummary order={order} locale={locale} heading={t("orderTitle")} />
      {actions.length > 0 ? (
        <div className="grid gap-3">
          <h2 className="font-semibold">{t("moveStatus")}</h2>
          <p className="text-sm text-muted-foreground">{t("cancelHint")}</p>
          <div className="flex flex-wrap gap-3">
            {actions.map((action) => (
              <form key={action.status} action={updateOrderStatusAction}>
                <input type="hidden" name="orderId" value={order.id} />
                <input type="hidden" name="status" value={action.status} />
                <Button type="submit" variant={action.status === "cancelled" ? "outline" : "default"}>
                  {action.label}
                </Button>
              </form>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default async function AdminOrderPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  return (
    <Suspense fallback={<div className="px-4 py-8"><LoadingLabel /></div>}>
      <OrderEditor id={id} locale={locale} />
    </Suspense>
  );
}
