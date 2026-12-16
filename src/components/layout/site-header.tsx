import { Suspense } from "react";
import { getTranslations } from "next-intl/server";

import { AccountMenu } from "@/components/layout/account-menu";
import { CartLink } from "@/components/layout/cart-link";
import { DrinksMenu } from "@/components/layout/drinks-menu";
import { LocaleSwitcher } from "@/components/layout/locale-switcher";
import { MobileNav } from "@/components/layout/mobile-nav";
import { headerItemClass } from "@/components/layout/nav-styles";
import { Link } from "@/lib/i18n/navigation";

export async function SiteHeader() {
  const t = await getTranslations("Nav");

  return (
    <header data-site-header className="relative top-0 z-40 border-b border-white/10 bg-stage text-white">
      <div className="mx-auto flex w-full max-w-6xl flex-nowrap items-center gap-x-2 px-4 py-2.5 sm:gap-x-3 md:flex-wrap md:gap-y-1">
        <Link
          href="/"
          aria-label="Ron Depot Cash & Carry"
          className="mr-auto flex min-h-11 min-w-0 shrink items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <img
            src="/brand/logo.jpg"
            alt=""
            width={798}
            height={231}
            className="h-10 w-auto max-w-[min(100%,11.5rem)] sm:h-14 sm:max-w-none"
          />
        </Link>
        <nav className="hidden items-center gap-1 md:flex" aria-label={t("home")}>
          <DrinksMenu />
          <Link href="/location" className={headerItemClass}>
            {t("location")}
          </Link>
          <Link href="/wholesale" className={headerItemClass}>
            {t("wholesale")}
          </Link>
          <CartLink />
          <Suspense fallback={<span className="inline-flex size-11" aria-hidden="true" />}>
            <AccountMenu />
          </Suspense>
        </nav>
        <div className="ml-4 hidden md:flex">
          <LocaleSwitcher />
        </div>
        <MobileNav
          account={
            <Suspense fallback={<span className="inline-flex size-11" aria-hidden="true" />}>
              <AccountMenu />
            </Suspense>
          }
        />
      </div>
    </header>
  );
}
