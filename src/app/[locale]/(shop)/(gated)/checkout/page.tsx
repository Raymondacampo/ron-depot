import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";

import { CheckoutForm } from "@/components/shop/checkout-form";
import { LoadingLabel } from "@/components/shop/loading-label";
import { getCurrentSession } from "@/lib/auth/session";
import { redirectTo } from "@/lib/redirect";
import { listStores } from "@/server/catalog";

export const instant = false;

async function CheckoutBody() {
  const t = await getTranslations("Checkout");
  const session = await getCurrentSession();
  const locale = await getLocale();
  if (!session) {
    redirectTo("/sign-in?next=/checkout", locale);
  }

  const stores = await listStores();

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-8">
      <div className="max-w-2xl space-y-2">
        <h1 className="text-3xl font-semibold">{t("title")}</h1>
        <p>{t("intro")}</p>
      </div>
      <CheckoutForm
        stores={stores.map((store) => ({
          id: store.id,
          name: store.name,
          address: store.address,
          city: store.city,
        }))}
      />
    </div>
  );
}

export default async function CheckoutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-8">
          <LoadingLabel />
        </div>
      }
    >
      <CheckoutBody />
    </Suspense>
  );
}
