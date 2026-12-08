import { getTranslations, setRequestLocale } from "next-intl/server";

import { CartView } from "@/components/shop/cart-view";
import { PageFrame } from "@/components/shop/page-frame";
import { pageTitleClass } from "@/components/shop/shop-styles";

export const instant = false;

export default async function CartPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Cart");

  return (
    <PageFrame canvas>
      <h1 className={pageTitleClass}>{t("title")}</h1>
      <CartView />
    </PageFrame>
  );
}
