"use client";

import { useEffect, useState } from "react";
import { cn } from "cn";
import { Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";

import { useCart } from "@/components/shop/cart-provider";
import {
  quantityDecreaseClass,
  quantityGroupClass,
  quantityIncreaseClass,
  textLinkPrimaryClass,
} from "@/components/shop/shop-styles";
import { SlidingQuantity } from "@/components/shop/sliding-quantity";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/lib/i18n/navigation";
import { formatDop } from "@/lib/money";
import { getCartSnapshot } from "@/server/actions";

type Snapshot = Awaited<ReturnType<typeof getCartSnapshot>>[number];

const removeClass =
  "inline-flex size-11 items-center justify-center text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function CartView() {
  const t = useTranslations("Cart");
  const productT = useTranslations("Product");
  const states = useTranslations("States");
  const cart = useCart();
  const [rows, setRows] = useState<Snapshot[]>([]);
  const [loading, setLoading] = useState(true);
  const variantIdsKey = cart.lines.map((line) => line.variantId).join(",");

  useEffect(() => {
    if (!cart.ready) {
      return;
    }
    let cancelled = false;
    const variantIds = variantIdsKey.length === 0 ? [] : variantIdsKey.split(",");
    void getCartSnapshot(variantIds).then((snapshot) => {
      if (!cancelled) {
        setRows(snapshot);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [variantIdsKey, cart.ready]);

  if (!cart.ready || loading) {
    return <p className="text-muted-foreground">{states("loading")}</p>;
  }

  if (cart.lines.length === 0) {
    return (
      <div>
        <p>{t("empty")}</p>
        <Link href="/" className={cn(textLinkPrimaryClass, "mt-4")}>
          {t("continue")}
        </Link>
      </div>
    );
  }

  const detailed = cart.lines.map((line) => {
    const row = rows.find((item) => item.id === line.variantId);
    return { line, row };
  });
  const subtotal = detailed.reduce((sum, item) => {
    if (!item.row || !item.row.isActive || item.row.stock <= 0) {
      return sum;
    }
    return sum + item.row.priceCents * Math.min(item.line.quantity, item.row.stock);
  }, 0);
  const itemCount = cart.lines.reduce((sum, line) => sum + line.quantity, 0);

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-x-10">
      <ul>
        {detailed.map(({ line, row }) => {
          const unavailable = !row || !row.isActive || row.stock <= 0;
          const quantity = row ? Math.min(line.quantity, Math.max(row.stock, 0)) : line.quantity;
          const price = row ? formatDop(row.priceCents) : "";
          return (
            <li
              key={line.variantId}
              className="grid grid-cols-[6rem_minmax(0,1fr)] items-center gap-x-3 gap-y-2 border-b border-border py-4 lg:grid-cols-[8rem_minmax(0,1fr)_auto] lg:items-start lg:gap-x-5 lg:py-5"
            >
              {row ? (
                <img
                  src={row.imageUrl}
                  alt={`${row.productName} ${row.brand}`}
                  className="size-24 object-contain lg:row-span-2 lg:size-32 lg:self-center"
                />
              ) : (
                <div className="size-24 lg:row-span-2 lg:size-32" />
              )}
              <div className="min-w-0">
                <p className="font-semibold leading-snug">{row?.productName ?? line.variantId}</p>
                <p className="text-sm text-muted-foreground">{row?.sizeLabel}</p>
                <p className="mt-1 font-medium tabular-nums lg:hidden">{price}</p>
                {unavailable ? <p className="mt-1 text-sm">{productT("unavailable")}</p> : null}
              </div>
              <p className="hidden text-right font-medium tabular-nums lg:block">{price}</p>
              <div className="col-span-2 flex items-center justify-end lg:col-span-1 lg:col-start-2 lg:row-start-2 lg:justify-start">
                <div className={quantityGroupClass} role="group" aria-label={productT("quantity")}>
                  <button
                    type="button"
                    className={quantityDecreaseClass}
                    onClick={() => row && cart.setQuantity(line.variantId, quantity - 1, row.stock)}
                    disabled={unavailable}
                    aria-label={t("decrease")}
                  >
                    −
                  </button>
                  <span aria-live="polite">
                    <SlidingQuantity value={unavailable ? 0 : quantity} />
                  </span>
                  <button
                    type="button"
                    className={quantityIncreaseClass}
                    onClick={() => row && cart.setQuantity(line.variantId, quantity + 1, row.stock)}
                    disabled={unavailable || quantity >= (row?.stock ?? 0)}
                    aria-label={t("increase")}
                  >
                    +
                  </button>
                </div>
                <button
                  type="button"
                  className={removeClass}
                  onClick={() => cart.remove(line.variantId)}
                  aria-label={t("remove")}
                >
                  <Trash2 className="size-5" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      <aside className="mt-6 lg:sticky lg:top-8 lg:mt-0">
        <div className="lg:rounded-lg lg:border lg:border-border lg:p-5">
          <p className="text-muted-foreground">{t("items", { count: itemCount })}</p>
          <div className="mt-4 flex items-baseline justify-between gap-4">
            <p className="text-muted-foreground">{t("subtotal")}</p>
            <p className="text-xl font-semibold tabular-nums">{formatDop(subtotal)}</p>
          </div>
        </div>
        <Link href="/checkout" className={cn(buttonVariants({ variant: "commit" }), "mt-6")}>
          {t("checkout")}
        </Link>
        <Link href="/" className={cn(buttonVariants({ variant: "quiet" }), "mt-4")}>
          {t("continue")}
        </Link>
      </aside>
    </div>
  );
}
