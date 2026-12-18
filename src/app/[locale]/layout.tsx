import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ShopChrome } from "@/components/layout/shop-chrome";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteLogoHeader } from "@/components/layout/site-logo-header";
import { BootLoader } from "@/components/shop/boot-loader";
import { CartNotice } from "@/components/shop/cart-notice";
import { CartProvider } from "@/components/shop/cart-provider";
import { LoadingLabel } from "@/components/shop/loading-label";
import { ProductSearchLoader } from "@/components/shop/product-search-loader";
import { routing } from "@/lib/i18n/routing";

export const instant = false;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();
  const t = await getTranslations("Nav");

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      <CartProvider>
        <BootLoader />
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-3 focus:text-primary-foreground"
        >
          {t("skip")}
        </a>
        <ShopChrome
          header={<SiteHeader />}
          logoHeader={<SiteLogoHeader />}
          footer={
            <Suspense fallback={<LoadingLabel />}>
              <SiteFooter />
            </Suspense>
          }
          cartNotice={<CartNotice />}
          search={
            <Suspense fallback={null}>
              <ProductSearchLoader />
            </Suspense>
          }
        >
          {children}
        </ShopChrome>
      </CartProvider>
    </NextIntlClientProvider>
  );
}
