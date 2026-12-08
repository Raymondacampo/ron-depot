import { cn } from "cn";
import { getTranslations } from "next-intl/server";

import { HoursList } from "@/components/shop/hours-list";
import { displayLabelClass, pageTitleClass, panelClass } from "@/components/shop/shop-styles";
import { formatOrderDate, shortOrderId } from "@/lib/format";
import { formatDop } from "@/lib/money";

type Line = {
  id: string;
  productName: string;
  brand: string;
  sizeLabel: string;
  quantity: number;
  lineTotalCents: number;
};

type OrderView = {
  id: string;
  status: "placed" | "ready_for_pickup" | "picked_up" | "cancelled";
  phone: string;
  note: string | null;
  subtotalCents: number;
  createdAt: Date;
  store: { name: string; address: string; city: string };
  lines: Line[];
};

export async function OrderSummary({
  order,
  locale,
  heading,
}: {
  order: OrderView;
  locale: string;
  heading?: string;
}) {
  const t = await getTranslations("Orders");

  return (
    <article className="grid gap-6">
      <header className="space-y-2">
        <h1 className={pageTitleClass}>{heading ?? t("number")}</h1>
        <p className="font-mono text-sm">{shortOrderId(order.id)}</p>
        <p>
          <span className="font-medium">{t("status")}:</span> {t(order.status)}
        </p>
        <p>
          <span className="font-medium">{t("date")}:</span> {formatOrderDate(order.createdAt, locale)}
        </p>
      </header>
      {order.status === "cancelled" ? (
        <p className="rounded-md border border-border bg-card px-3 py-2 text-sm">{t("cancelledNote")}</p>
      ) : null}
      <ul className={cn(panelClass, "divide-y divide-border")}>
        {order.lines.map((line) => (
          <li key={line.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
            <div>
              <p className="font-medium">
                {line.productName} · {line.sizeLabel}
              </p>
              <p className="text-sm text-muted-foreground">
                {line.brand} · × {line.quantity}
              </p>
            </div>
            <p>{formatDop(line.lineTotalCents)}</p>
          </li>
        ))}
      </ul>
      <p className="text-lg font-semibold">
        {t("total")}: {formatDop(order.subtotalCents)}
      </p>
      <section className={cn(panelClass, "p-4")}>
        <h2 className="font-semibold">{t("store")}</h2>
        <p className="mt-2">{order.store.name}</p>
        <p className={cn(displayLabelClass, "text-xl")}>{order.store.address}</p>
        <p>{order.store.city}</p>
        <p className="mt-2 text-sm">
          {t("phone")}: {order.phone}
        </p>
        {order.note ? (
          <p className="mt-2 text-sm">
            {t("note")}: {order.note}
          </p>
        ) : null}
        <div className="mt-4">
          <HoursList />
        </div>
      </section>
    </article>
  );
}
