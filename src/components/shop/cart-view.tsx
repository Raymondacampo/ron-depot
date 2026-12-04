"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

import { useCart } from "@/components/shop/cart-provider";
import { Button } from "@/components/ui/button";
import { Link } from "@/lib/i18n/navigation";
import { formatDop } from "@/lib/money";
import { getCartSnapshot } from "@/server/actions";

type Snapshot = Awaited<ReturnType<typeof getCartSnapshot>>[number];

export function CartView() {
  const t = useTranslations("Cart");
  const productT = useTranslations("Product");
  const states = useTranslations("States");
  const cart = useCart();
  const [rows, setRows] = useState<Snapshot[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!cart.ready) {
      return;
    }
    let cancelled = false;
    setLoading(true);
    void getCartSnapshot(cart.lines.map((line) => line.variantId)).then((snapshot) => {
      if (!cancelled) {
        setRows(snapshot);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [cart.lines, cart.ready]);

  if (!cart.ready || loading) {
    return <p className="text-muted-foreground">{states("loading")}</p>;
  }

  if (cart.lines.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-card p-6">
        <p>{t("empty")}</p>
        <Link href="/" className="mt-4 inline-flex h-11 items-center font-medium text-primary">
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

  return (
    <div className="grid gap-4">
      <ul className="grid gap-3">
        {detailed.map(({ line, row }) => {
          const unavailable = !row || !row.isActive || row.stock <= 0;
          const quantity = row ? Math.min(line.quantity, Math.max(row.stock, 0)) : line.quantity;
          return (
            <li key={line.variantId} className="grid gap-3 rounded-lg border border-border bg-card p-4 sm:grid-cols-[96px_1fr_auto]">
              {row ? (
                <img src={row.imageUrl} alt={`${row.productName} ${row.brand}`} className="h-24 w-24 rounded-md bg-muted object-contain" />
              ) : (
                <div className="h-24 w-24 rounded-md bg-muted" />
              )}
              <div>
                <p className="font-semibold">{row?.productName ?? line.variantId}</p>
                <p className="text-sm text-muted-foreground">{row?.brand}</p>
                <p className="text-sm">{row?.sizeLabel}</p>
                <p className="mt-1">{row ? formatDop(row.priceCents) : ""}</p>
                {unavailable ? <p className="mt-2 text-sm">{productT("unavailable")}</p> : null}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  aria-label={t("decrease")}
                  onClick={() => row && cart.setQuantity(line.variantId, quantity - 1, row.stock)}
                  disabled={unavailable}
                >
                  −
                </Button>
                <span className="min-w-8 text-center" aria-live="polite">
                  {unavailable ? 0 : quantity}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  aria-label={t("increase")}
                  onClick={() => row && cart.setQuantity(line.variantId, quantity + 1, row.stock)}
                  disabled={unavailable || quantity >= (row?.stock ?? 0)}
                >
                  +
                </Button>
                <Button type="button" variant="ghost" onClick={() => cart.remove(line.variantId)}>
                  {t("remove")}
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-4">
        <p className="text-lg font-semibold">
          {t("subtotal")}: {formatDop(subtotal)}
        </p>
        <Link href="/checkout" className="inline-flex h-11 items-center rounded-lg bg-primary px-4 font-medium text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
          {t("checkout")}
        </Link>
      </div>
    </div>
  );
}
