"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { useCart } from "@/components/shop/cart-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { formatDop } from "@/lib/money";

type VariantOption = {
  id: string;
  sizeLabel: string;
  priceCents: number;
  stock: number;
};

export function AddToCart({ variants }: { variants: VariantOption[] }) {
  const t = useTranslations("Product");
  const cart = useCart();
  const [variantId, setVariantId] = useState(variants[0]?.id ?? "");
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");
  const selected = variants.find((variant) => variant.id === variantId) ?? variants[0];
  const unavailable = !selected || selected.stock <= 0;
  const max = selected?.stock ?? 0;

  if (!selected) {
    return <p>{t("unavailable")}</p>;
  }

  return (
    <form
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        setMessage("");
        if (unavailable) {
          return;
        }
        const added = cart.add(selected.id, quantity, selected.stock);
        if (added) {
          setMessage(t("added"));
        }
      }}
    >
      <fieldset className="grid gap-3">
        <legend className="text-sm font-medium">{t("size")}</legend>
        {variants.map((variant) => {
          const out = variant.stock <= 0;
          return (
            <label
              key={variant.id}
              className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-border px-3 py-2 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ring"
            >
              <input
                type="radio"
                name="size"
                value={variant.id}
                checked={variant.id === selected.id}
                onChange={() => {
                  setVariantId(variant.id);
                  setQuantity(1);
                  setMessage("");
                }}
              />
              <span className="flex flex-1 flex-wrap items-center justify-between gap-2">
                <span>
                  {variant.sizeLabel} · {formatDop(variant.priceCents)}
                </span>
                <Badge variant={out ? "outline" : "secondary"}>
                  {out ? t("unavailable") : t("available")}
                </Badge>
              </span>
              <span className="text-sm text-muted-foreground">
                {out ? t("unavailable") : t("remaining", { count: variant.stock })}
              </span>
            </label>
          );
        })}
      </fieldset>
      <div className="grid gap-2">
        <Label htmlFor="quantity">{t("quantity")}</Label>
        <input
          id="quantity"
          className="h-11 w-28 rounded-lg border border-input bg-card px-3 text-base"
          type="number"
          min={1}
          max={Math.max(max, 1)}
          value={quantity}
          disabled={unavailable}
          onChange={(event) => {
            const next = Number(event.target.value);
            if (!Number.isFinite(next)) {
              return;
            }
            setQuantity(Math.max(1, Math.min(max, next)));
          }}
        />
      </div>
      <Button type="submit" disabled={unavailable}>
        {unavailable ? t("unavailable") : t("add")}
      </Button>
      {message ? (
        <p role="status" className="text-sm">
          {message}
        </p>
      ) : null}
    </form>
  );
}
