"use client";

import { useEffect, useRef, useState } from "react";
import { ShoppingCart } from "lucide-react";
import { useTranslations } from "next-intl";

import { useCart } from "@/components/shop/cart-provider";
import { quantityDecreaseClass, quantityGroupClass, quantityIncreaseClass } from "@/components/shop/shop-styles";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { formatDop } from "@/lib/money";

type VariantOption = {
  id: string;
  sizeLabel: string;
  priceCents: number;
  compareAtCents: number | null;
  stock: number;
};

function initialVariantId(variants: VariantOption[], preferredId?: string) {
  const preferred = preferredId
    ? variants.find((variant) => variant.id === preferredId && variant.stock > 0)
    : undefined;
  return (preferred ?? variants.find((variant) => variant.stock > 0) ?? variants[0])?.id ?? "";
}

function SlidingQuantity({ value }: { value: number }) {
  const previous = useRef(value);
  const [outgoing, setOutgoing] = useState<number | null>(null);

  useEffect(() => {
    if (previous.current === value) {
      return;
    }
    const leaving = previous.current;
    previous.current = value;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    setOutgoing(leaving);
    const timeout = window.setTimeout(() => setOutgoing(null), 200);
    return () => window.clearTimeout(timeout);
  }, [value]);

  return (
    <span className="relative inline-flex h-6 min-w-11 items-center justify-center overflow-hidden px-1">
      <span key={value} className="qty-enter tabular-nums">
        {value}
      </span>
      {outgoing !== null ? (
        <span aria-hidden="true" className="qty-exit absolute inset-0 flex items-center justify-center tabular-nums">
          {outgoing}
        </span>
      ) : null}
    </span>
  );
}

function PriceFigure({
  amount,
  compareAt,
  wasLabel,
  variantId,
}: {
  amount: string;
  compareAt: string | null;
  wasLabel: string | null;
  variantId: string;
}) {
  return (
    <p aria-live="polite" className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
      {compareAt && wasLabel ? (
        <>
          <span className="sr-only">{wasLabel}</span>
          <span aria-hidden="true" className="text-lg text-muted-foreground line-through tabular-nums">
            {compareAt}
          </span>
        </>
      ) : null}
      <span key={variantId} className="price-in inline-block text-4xl font-semibold tabular-nums text-foreground">
        {amount}
      </span>
    </p>
  );
}

function AddButton({ disabled, label }: { disabled: boolean; label: string }) {
  return (
    <Button type="submit" variant="commit" disabled={disabled}>
      <ShoppingCart aria-hidden="true" className="size-5" />
      {label}
    </Button>
  );
}

export function AddToCart({
  description,
  variants,
  initialSizeId,
}: {
  description: string;
  variants: VariantOption[];
  initialSizeId?: string;
}) {
  const t = useTranslations("Product");
  const cart = useCart();
  const [variantId, setVariantId] = useState(() => initialVariantId(variants, initialSizeId));
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");
  const selected = variants.find((variant) => variant.id === variantId) ?? variants[0];
  const unavailable = !selected || selected.stock <= 0;
  const max = selected?.stock ?? 0;
  const selectedPrice = selected ? formatDop(selected.priceCents) : "";
  const selectedCompare =
    selected?.compareAtCents != null ? formatDop(selected.compareAtCents) : null;
  const canDecrease = quantity > 1;
  const canIncrease = !unavailable && quantity < max;
  const actionLabel = unavailable ? t("unavailable") : t("add");

  if (!selected) {
    return <p>{t("unavailable")}</p>;
  }

  return (
    <form
      className="grid gap-5 md:gap-6"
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
      <p className="max-w-[70ch] text-base leading-relaxed text-muted-foreground">{description}</p>
      <PriceFigure
        amount={selectedPrice}
        compareAt={selectedCompare}
        wasLabel={selectedCompare ? t("wasPrice", { price: selectedCompare }) : null}
        variantId={selected.id}
      />
      <fieldset>
        <legend className="sr-only">{t("size")}</legend>
        <div className={variants.length > 1 ? "grid grid-cols-2 gap-x-2 gap-y-4 pt-3" : "grid max-w-xs grid-cols-1 pt-3"}>
          {variants.map((variant) => {
            const out = variant.stock <= 0;
            const active = variant.id === selected.id;
            const onOffer = variant.compareAtCents != null;
            return (
              <label
                key={variant.id}
                className={`relative grid min-h-11 gap-1 overflow-visible rounded-lg border-2 px-4 py-3 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring motion-safe:transition-colors ${
                  active ? "border-primary bg-secondary" : "border-border bg-card"
                } ${out ? "text-muted-foreground" : "text-foreground"}`}
              >
                <input
                  type="radio"
                  name="size"
                  value={variant.id}
                  className={`absolute inset-0 opacity-0 ${out ? "cursor-not-allowed" : "cursor-pointer"}`}
                  disabled={out}
                  checked={variant.id === selected.id}
                  onChange={() => {
                    setVariantId(variant.id);
                    setQuantity(1);
                    setMessage("");
                  }}
                />
                {onOffer ? (
                  <span className="pointer-events-none absolute top-0 left-3 z-10 -translate-y-1/2 rounded-md bg-brand px-2 py-1 font-anton text-xs font-normal uppercase leading-none tracking-wide text-white">
                    {t("offer")}
                  </span>
                ) : null}
                <span className="text-2xl font-semibold leading-none">{variant.sizeLabel}</span>
                <span className="text-sm text-muted-foreground">
                  {out ? t("unavailable") : t("remaining", { count: variant.stock })}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>
      <div className="grid gap-2">
        <Label htmlFor="quantity">{t("quantity")}</Label>
        <div id="quantity" className={quantityGroupClass} role="group" aria-label={t("quantity")}>
          <button
            type="button"
            className={quantityDecreaseClass}
            onClick={() => setQuantity((current) => Math.max(1, current - 1))}
            disabled={!canDecrease || unavailable}
            aria-label={t("decrease")}
          >
            −
          </button>
          <SlidingQuantity value={quantity} />
          <button
            type="button"
            className={quantityIncreaseClass}
            onClick={() => setQuantity((current) => Math.min(max, current + 1))}
            disabled={!canIncrease}
            aria-label={t("increase")}
          >
            +
          </button>
        </div>
      </div>
      <AddButton disabled={unavailable} label={actionLabel} />
      {message ? (
        <p role="status" className="text-sm">
          {message}
        </p>
      ) : null}
    </form>
  );
}
