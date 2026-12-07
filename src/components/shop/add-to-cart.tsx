"use client";

import { useEffect, useRef, useState } from "react";
import { ShoppingCart } from "lucide-react";
import { useTranslations } from "next-intl";

import { useCart } from "@/components/shop/cart-provider";
import { Label } from "@/components/ui/label";
import { formatDop } from "@/lib/money";

type VariantOption = {
  id: string;
  sizeLabel: string;
  priceCents: number;
  stock: number;
};

function initialVariantId(variants: VariantOption[]) {
  return (variants.find((variant) => variant.stock > 0) ?? variants[0])?.id ?? "";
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

function PriceFigure({ amount, variantId }: { amount: string; variantId: string }) {
  return (
    <p aria-live="polite">
      <span key={variantId} className="price-in inline-block text-4xl font-semibold tabular-nums text-foreground">
        {amount}
      </span>
    </p>
  );
}

function AddButton({ disabled, label }: { disabled: boolean; label: string }) {
  return (
    <div
      className={
        disabled
          ? "opacity-50 [filter:drop-shadow(0_10px_16px_rgba(4,32,133,0.28))]"
          : "transition-[transform,filter] duration-200 ease-out [filter:drop-shadow(0_10px_16px_rgba(4,32,133,0.28))] hover:scale-105 hover:[filter:drop-shadow(0_16px_24px_rgba(4,32,133,0.55))] motion-reduce:transition-none motion-reduce:hover:scale-100"
      }
    >
      <button
        type="submit"
        disabled={disabled}
        className="inline-flex rounded-full h-14 w-full cursor-pointer items-center justify-center gap-3 bg-primary px-10 font-medium text-primary-foreground transition-colors duration-600 hover:bg-[#021456] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring disabled:cursor-not-allowed motion-reduce:transition-none"
      >
        <ShoppingCart aria-hidden="true" className="size-5" />
        {label}
      </button>
    </div>
  );
}

export function AddToCart({
  description,
  variants,
}: {
  description: string;
  variants: VariantOption[];
}) {
  const t = useTranslations("Product");
  const cart = useCart();
  const [variantId, setVariantId] = useState(() => initialVariantId(variants));
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");
  const selected = variants.find((variant) => variant.id === variantId) ?? variants[0];
  const unavailable = !selected || selected.stock <= 0;
  const max = selected?.stock ?? 0;
  const selectedPrice = selected ? formatDop(selected.priceCents) : "";
  const canDecrease = quantity > 1;
  const canIncrease = !unavailable && quantity < max;
  const actionLabel = unavailable ? t("unavailable") : t("add");

  if (!selected) {
    return <p>{t("unavailable")}</p>;
  }

  return (
    <form
      className="grid gap-5 pb-28 md:gap-6 md:pb-0"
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
      <PriceFigure amount={selectedPrice} variantId={selected.id} />
      <fieldset>
        <legend className="sr-only">{t("size")}</legend>
        <div className={variants.length > 1 ? "grid grid-cols-2 gap-2" : "grid max-w-xs grid-cols-1"}>
          {variants.map((variant) => {
            const out = variant.stock <= 0;
            const active = variant.id === selected.id;
            return (
              <label
                key={variant.id}
                className={`relative grid min-h-11 gap-1 rounded-lg border-2 px-4 py-3 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring motion-safe:transition-colors ${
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
        <div
          id="quantity"
          className="inline-flex h-11 w-fit items-center rounded-lg border border-input bg-card"
          role="group"
          aria-label={t("quantity")}
        >
          <button
            type="button"
            className="inline-flex size-11 cursor-pointer items-center justify-center rounded-l-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:text-muted-foreground"
            onClick={() => setQuantity((current) => Math.max(1, current - 1))}
            disabled={!canDecrease || unavailable}
            aria-label={t("decrease")}
          >
            −
          </button>
          <SlidingQuantity value={quantity} />
          <button
            type="button"
            className="inline-flex size-11 cursor-pointer items-center justify-center rounded-r-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:text-muted-foreground"
            onClick={() => setQuantity((current) => Math.min(max, current + 1))}
            disabled={!canIncrease}
            aria-label={t("increase")}
          >
            +
          </button>
        </div>
      </div>
      <div className="hidden md:block">
        <AddButton disabled={unavailable} label={actionLabel} />
      </div>
      {message ? (
        <p role="status" className="text-sm">
          {message}
        </p>
      ) : null}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-white px-4 py-3 md:hidden">
        <div className="mx-auto w-full max-w-6xl">
          <AddButton disabled={unavailable} label={actionLabel} />
        </div>
      </div>
    </form>
  );
}
