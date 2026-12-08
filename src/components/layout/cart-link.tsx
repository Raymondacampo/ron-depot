"use client";

import { cn } from "cn";
import { ShoppingCart } from "lucide-react";
import { useTranslations } from "next-intl";

import { headerIconClass } from "@/components/layout/nav-styles";
import { useCart } from "@/components/shop/cart-provider";
import { Link } from "@/lib/i18n/navigation";

export function CartLink({ className }: { className?: string }) {
  const t = useTranslations("Nav");
  const { lines } = useCart();
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);

  return (
    <Link href="/cart" className={cn(headerIconClass, className)}>
      <span className="relative" aria-hidden="true">
        <ShoppingCart className="size-5" />
        <span className="absolute -top-2 -right-2.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-xs leading-none font-semibold text-white tabular-nums">
          {count}
        </span>
      </span>
      <span className="sr-only">
        {t("cart")} {count}
      </span>
    </Link>
  );
}
