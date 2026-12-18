import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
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
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-3 focus:text-primary-foreground"
        >
          {t("skip")}
        </a>
        <SiteHeader />
        <main id="content" className="flex flex-1 flex-col">
          {children}
        </main>
        <Suspense fallback={<LoadingLabel />}>
          <SiteFooter />
        </Suspense>
        <CartNotice />
        <Suspense fallback={null}>
          <ProductSearchLoader />
        </Suspense>
      </CartProvider>
    </NextIntlClientProvider>
  );
}
