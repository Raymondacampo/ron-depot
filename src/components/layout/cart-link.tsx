"use client";

import { cn } from "cn";
import { ShoppingCart } from "lucide-react";
import { useTranslations } from "next-intl";

import { headerItemClass } from "@/components/layout/nav-styles";
import { useCart } from "@/components/shop/cart-provider";
import { Link } from "@/lib/i18n/navigation";

export function CartLink({ className }: { className?: string }) {
  const t = useTranslations("Nav");
  const { lines } = useCart();
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);

  return (
    <Link href="/cart" className={cn(headerItemClass, "gap-1.5", className)}>
      <ShoppingCart aria-hidden="true" className="size-5" />
      <span className="sr-only">{t("cart")}</span>
      <span className="inline-flex min-w-6 shrink-0 items-center justify-center rounded-full bg-white/15 px-1.5 text-xs text-white">
        {count}
      </span>
    </Link>
  );
}
