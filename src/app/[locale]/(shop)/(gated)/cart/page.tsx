import { getTranslations, setRequestLocale } from "next-intl/server";

import { CartView } from "@/components/shop/cart-view";

export const instant = false;

export default async function CartPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Cart");

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-8">
      <h1 className="text-3xl font-semibold">{t("title")}</h1>
      <CartView />
    </div>
  );
}
