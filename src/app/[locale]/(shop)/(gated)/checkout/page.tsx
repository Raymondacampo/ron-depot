import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";

import { CheckoutForm } from "@/components/shop/checkout-form";
import { LoadingLabel } from "@/components/shop/loading-label";
import { PageFrame } from "@/components/shop/page-frame";
import { introClass, pageTitleClass } from "@/components/shop/shop-styles";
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
    <PageFrame>
      <div className={introClass}>
        <h1 className={pageTitleClass}>{t("title")}</h1>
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
    </PageFrame>
  );
}

export default async function CheckoutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <Suspense
      fallback={
        <PageFrame>
          <LoadingLabel />
        </PageFrame>
      }
    >
      <CheckoutBody />
    </Suspense>
  );
}
