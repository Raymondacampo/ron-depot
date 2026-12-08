"use client";

import { useActionState, useEffect, useState } from "react";
import { cn } from "cn";
import { useTranslations } from "next-intl";

import { useCart } from "@/components/shop/cart-provider";
import { HoursList } from "@/components/shop/hours-list";
import { displayLabelClass, panelClass } from "@/components/shop/shop-styles";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatDop } from "@/lib/money";
import { getCartSnapshot, placeOrderAction, type FormState } from "@/server/actions";

type StoreOption = {
  id: string;
  name: string;
  address: string;
  city: string;
};

const initialState: FormState = {};

export function CheckoutForm({ stores }: { stores: StoreOption[] }) {
  const t = useTranslations("Checkout");
  const cart = useCart();
  const [state, action, pending] = useActionState(placeOrderAction, initialState);
  const [storeId, setStoreId] = useState(stores[0]?.id ?? "");
  const [rows, setRows] = useState<Awaited<ReturnType<typeof getCartSnapshot>>>([]);
  const selected = stores.find((store) => store.id === storeId) ?? stores[0];

  useEffect(() => {
    if (!cart.ready) {
      return;
    }
    void getCartSnapshot(cart.lines.map((line) => line.variantId)).then(setRows);
  }, [cart.lines, cart.ready]);

  const lines = cart.lines
    .map((line) => {
      const row = rows.find((item) => item.id === line.variantId);
      if (!row || !row.isActive || row.stock <= 0) {
        return null;
      }
      return { variantId: line.variantId, quantity: Math.min(line.quantity, row.stock) };
    })
    .filter((line): line is { variantId: string; quantity: number } => line !== null);

  const subtotal = lines.reduce((sum, line) => {
    const row = rows.find((item) => item.id === line.variantId);
    return sum + (row ? row.priceCents * line.quantity : 0);
  }, 0);

  if (cart.ready && lines.length === 0) {
    return <p className={cn(panelClass, "p-6")}>{t("empty")}</p>;
  }

  return (
    <form action={action} className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <div className={cn(panelClass, "grid gap-4 p-4")}>
        <input type="hidden" name="lines" value={JSON.stringify(lines)} />
        {state.error ? (
          <p role="alert" className="rounded-md border border-brand px-3 py-2 text-sm">
            {state.error}
          </p>
        ) : null}
        <div className="grid gap-2">
          <Label htmlFor="phone">{t("phone")}</Label>
          <Input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" required aria-describedby="phone-hint" />
          <p id="phone-hint" className="text-sm text-muted-foreground">
            {t("phoneHint")}
          </p>
          {state.fieldErrors?.phone ? <p className="text-sm">{state.fieldErrors.phone[0]}</p> : null}
        </div>
        <div className="grid gap-2">
          <Label htmlFor="storeId">{t("store")}</Label>
          <select
            id="storeId"
            name="storeId"
            className="h-11 rounded-lg border border-input bg-card px-3 text-base"
            value={storeId}
            onChange={(event) => setStoreId(event.target.value)}
            required
          >
            <option value="">{t("storePlaceholder")}</option>
            {stores.map((store) => (
              <option key={store.id} value={store.id}>
                {store.address}, {store.city}
              </option>
            ))}
          </select>
          {state.fieldErrors?.storeId ? <p className="text-sm">{state.fieldErrors.storeId[0]}</p> : null}
        </div>
        <div className="grid gap-2">
          <Label htmlFor="note">{t("note")}</Label>
          <Textarea id="note" name="note" className="min-h-24 bg-card text-base" aria-describedby="note-hint" />
          <p id="note-hint" className="text-sm text-muted-foreground">
            {t("noteHint")}
          </p>
        </div>
        <Button type="submit" variant="commit" disabled={pending || lines.length === 0}>
          {pending ? "…" : t("place")}
        </Button>
      </div>
      <aside className={cn(panelClass, "p-4")}>
        <p className="text-lg font-semibold">{formatDop(subtotal)}</p>
        {selected ? (
          <div className="mt-4 space-y-1 text-sm">
            <p className="font-medium">{selected.name}</p>
            <p className={cn(displayLabelClass, "text-xl")}>{selected.address}</p>
            <p>{selected.city}</p>
          </div>
        ) : null}
        <div className="mt-4">
          <HoursList />
        </div>
      </aside>
    </form>
  );
}
