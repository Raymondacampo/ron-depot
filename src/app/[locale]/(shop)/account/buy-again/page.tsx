import { cn } from "cn";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";

import { LoadingLabel } from "@/components/shop/loading-label";
import { PageFrame } from "@/components/shop/page-frame";
import { pageTitleClass, panelClass } from "@/components/shop/shop-styles";
import { getCurrentSession } from "@/lib/auth/session";
import { Link } from "@/lib/i18n/navigation";
import { redirectTo } from "@/lib/redirect";
import { listBuyAgain } from "@/server/orders";

export const instant = false;

async function BuyAgainList({ locale }: { locale: string }) {
  const t = await getTranslations("BuyAgain");
  const session = await getCurrentSession();
  if (!session) {
    redirectTo("/sign-in?next=/account/buy-again", locale);
  }

  const products = await listBuyAgain(session.user.id);

  return (
    <PageFrame>
      <h1 className={pageTitleClass}>{t("title")}</h1>
      {products.length === 0 ? (
        <p className={cn(panelClass, "p-6")}>{t("empty")}</p>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <li key={product.id} className={cn(panelClass, "overflow-hidden")}>
              <Link href={`/products/${product.slug}`} className="block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                <img src={product.imageUrl} alt={`${product.name} ${product.brand}`} className="aspect-[3/4] w-full object-contain" />
                <div className="space-y-1 p-4">
                  <p className="text-sm text-muted-foreground">{product.brand}</p>
                  <h2 className="text-lg font-semibold">{product.name}</h2>
                  <p className="text-sm font-medium text-primary">{t("open")}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </PageFrame>
  );
}

export default async function BuyAgainPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <Suspense fallback={<PageFrame><LoadingLabel /></PageFrame>}>
      <BuyAgainList locale={locale} />
    </Suspense>
  );
}
