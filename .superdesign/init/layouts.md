# Shared layouts
Every localized page uses the locale layout. Admin pages use the same header and footer.
## Root layout
- Path: `src/app/layout.tsx`
- HTML shell. Loads Geist and Anton, sets document language from the next-intl header, and paints the page background.

```tsx
import type { Metadata } from "next";
import { Anton, Geist } from "next/font/google";
import { headers } from "next/headers";

import "./globals.css";

export const instant = false;

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const anton = Anton({
  weight: "400",
  subsets: ["latin", "latin-ext"],
  variable: "--font-anton-family",
});

export const metadata: Metadata = {
  title: {
    default: "Ron Depot",
    template: "%s · Ron Depot",
  },
  description: "Ron Depot | Almacén de Bebidas",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const localeHeader = (await headers()).get("x-next-intl-locale");
  const lang = localeHeader === "en" ? "en" : "es";

  return (
    <html lang={lang} className={`${geistSans.variable} ${anton.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-background font-sans text-foreground">
        {children}
      </body>
    </html>
  );
}
```

## Locale layout
- Path: `src/app/[locale]/layout.tsx`
- Shop shell on every localized page: skip link, SiteHeader, main, SiteFooter, wrapped in next-intl and CartProvider.

```tsx
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { CartProvider } from "@/components/shop/cart-provider";
import { LoadingLabel } from "@/components/shop/loading-label";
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
        <main id="content" className="flex-1">
          {children}
        </main>
        <Suspense fallback={<LoadingLabel />}>
          <SiteFooter />
        </Suspense>
      </CartProvider>
    </NextIntlClientProvider>
  );
}
```

## Gated layout
- Path: `src/app/[locale]/(shop)/(gated)/layout.tsx`
- Age gate around catalog, product, cart, and checkout.

```tsx
import { cookies } from "next/headers";
import { getLocale } from "next-intl/server";
import { Suspense } from "react";

import { AgeGate } from "@/components/shop/age-gate";
import { LoadingLabel } from "@/components/shop/loading-label";
import { AGE_COOKIE } from "@/lib/catalog";
import { redirectTo } from "@/lib/redirect";

async function AgeBoundary({ children }: { children: React.ReactNode }) {
  const value = (await cookies()).get(AGE_COOKIE)?.value;
  if (value === "under") {
    redirectTo("/age-restricted", await getLocale());
  }
  if (value !== "ok") {
    return <AgeGate />;
  }
  return children;
}

export default function GatedLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-6xl px-4 py-8">
          <LoadingLabel />
        </div>
      }
    >
      <AgeBoundary>{children}</AgeBoundary>
    </Suspense>
  );
}
```

## SiteHeader
- Path: `src/components/layout/site-header.tsx`
- Navy top bar with logo, Stores, Wholesale, cart, account, language, and the mobile menu.

```tsx
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";

import { AccountMenu } from "@/components/layout/account-menu";
import { CartLink } from "@/components/layout/cart-link";
import { LocaleSwitcher } from "@/components/layout/locale-switcher";
import { MobileNav } from "@/components/layout/mobile-nav";
import { headerItemClass } from "@/components/layout/nav-styles";
import { Link } from "@/lib/i18n/navigation";

export async function SiteHeader() {
  const t = await getTranslations("Nav");

  return (
    <header data-site-header className="top-0 z-40 border-b border-white/10 bg-[#01062c] text-white">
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
        <nav className="hidden items-center gap-1 md:flex md:flex-wrap" aria-label={t("home")}>
          <Link href="/location" className={headerItemClass}>
            {t("location")}
          </Link>
          <Link href="/wholesale" className={headerItemClass}>
            {t("wholesale")}
          </Link>
          <CartLink />
          <Suspense fallback={<span className="inline-flex h-11 items-center px-3 text-sm text-white">{t("account")}</span>}>
            <AccountMenu />
          </Suspense>
          <LocaleSwitcher />
        </nav>
        <MobileNav
          account={
            <Suspense fallback={<span className="flex min-h-14 items-center px-4 text-2xl font-medium">{t("account")}</span>}>
              <AccountMenu variant="panel" />
            </Suspense>
          }
        />
      </div>
    </header>
  );
}
```

## SiteFooter
- Path: `src/components/layout/site-footer.tsx`
- Light footer with Stores, Wholesale, and Instagram.

```tsx
import { getTranslations } from "next-intl/server";

import { Link } from "@/lib/i18n/navigation";

export async function SiteFooter() {
  const t = await getTranslations("Nav");

  return (
    <footer className="mt-auto border-t border-border bg-card">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap gap-4 px-4 py-6 text-sm">
        <Link href="/location" className="inline-flex h-11 items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
          {t("location")}
        </Link>
        <Link href="/wholesale" className="inline-flex h-11 items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
          {t("wholesale")}
        </Link>
        <a
          href="https://instagram.com/rondepot"
          className="inline-flex h-11 items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Instagram
        </a>
      </div>
    </footer>
  );
}
```

## MobileNav
- Path: `src/components/layout/mobile-nav.tsx`
- Phone menu button and full-height panel under the header.

```tsx
"use client";

import { Menu, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { cn } from "cn";

import { CartLink } from "@/components/layout/cart-link";
import { LocaleSwitcher } from "@/components/layout/locale-switcher";
import { MenuLink } from "@/components/layout/menu-link";
import { usePathname } from "@/lib/i18n/navigation";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function isFocusable(element: HTMLElement) {
  if (element.closest("[inert]")) return false;
  const style = window.getComputedStyle(element);
  return style.display !== "none" && style.visibility !== "hidden" && element.getClientRects().length > 0;
}

export function MobileNav({ account }: { account: React.ReactNode }) {
  const t = useTranslations("Nav");
  const pathname = usePathname();
  const titleId = useId();
  const menuId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const generation = useRef(0);
  const closeTimer = useRef<number | null>(null);
  const seenPath = useRef(pathname);
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);

  const clearCloseTimer = useCallback(() => {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }, []);

  const closeMenu = useCallback(
    (options?: { restoreFocus?: boolean }) => {
      generation.current += 1;
      setOpen(false);
      clearCloseTimer();
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      closeTimer.current = window.setTimeout(() => {
        setMounted(false);
      }, reduce ? 0 : 300);
      if (options?.restoreFocus !== false) {
        toggleRef.current?.focus();
      }
    },
    [clearCloseTimer],
  );

  const openMenu = useCallback(() => {
    clearCloseTimer();
    const current = ++generation.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setMounted(true);
    if (reduce) {
      setOpen(true);
      return;
    }
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (generation.current === current) setOpen(true);
      });
    });
  }, [clearCloseTimer]);

  useEffect(() => {
    const header = document.querySelector<HTMLElement>("[data-site-header]");
    if (!header) return;
    const apply = () => {
      header.style.setProperty("--site-header-height", `${header.getBoundingClientRect().height}px`);
    };
    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (seenPath.current === pathname) return;
    seenPath.current = pathname;
    generation.current += 1;
    clearCloseTimer();
    setOpen(false);
    setMounted(false);
  }, [pathname, clearCloseTimer]);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const onChange = () => {
      if (!media.matches) return;
      generation.current += 1;
      clearCloseTimer();
      setOpen(false);
      setMounted(false);
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [clearCloseTimer]);

  useEffect(() => {
    return () => clearCloseTimer();
  }, [clearCloseTimer]);

  useEffect(() => {
    if (!mounted) return;
    document.documentElement.classList.add("menu-open");
    const header = document.querySelector("[data-site-header]");
    const inertTargets: Element[] = [];
    if (header?.parentElement) {
      for (const child of header.parentElement.children) {
        if (child !== header) {
          child.setAttribute("inert", "");
          inertTargets.push(child);
        }
      }
    }
    return () => {
      document.documentElement.classList.remove("menu-open");
      for (const target of inertTargets) target.removeAttribute("inert");
    };
  }, [mounted]);

  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => {
      panelRef.current?.querySelector<HTMLElement>("a[href], button:not([disabled])")?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [open]);

  useEffect(() => {
    if (!open) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu();
        return;
      }
      if (event.key !== "Tab") return;
      const header = document.querySelector<HTMLElement>("[data-site-header]");
      if (!header) return;
      const focusable = [...header.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(isFocusable);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !header.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !header.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, closeMenu]);

  return (
    <div className="flex shrink-0 items-center gap-1 md:hidden">
      <CartLink className="px-2" />
      <button
        ref={toggleRef}
        type="button"
        className="inline-flex size-11 items-center justify-center rounded-md text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={open ? t("closeMenu") : t("openMenu")}
        onClick={() => (open ? closeMenu() : openMenu())}
      >
        <span className="relative size-6" aria-hidden="true">
          <Menu
            className={cn(
              "absolute inset-0 size-6 transition-all duration-200 ease-out motion-reduce:transition-none",
              open ? "scale-75 rotate-90 opacity-0" : "scale-100 rotate-0 opacity-100",
            )}
          />
          <X
            className={cn(
              "absolute inset-0 size-6 transition-all duration-200 ease-out motion-reduce:transition-none",
              open ? "scale-100 rotate-0 opacity-100" : "scale-75 -rotate-90 opacity-0",
            )}
          />
        </span>
      </button>
      {mounted ? (
        <div
          id={menuId}
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-hidden={open ? undefined : true}
          inert={open ? undefined : true}
          data-open={open ? "true" : "false"}
          className="fixed inset-x-0 bottom-0 z-30 overflow-y-auto overscroll-contain bg-background transition-transform duration-300 ease-out motion-reduce:transition-none data-[open=false]:translate-x-full data-[open=true]:translate-x-0"
          style={{ top: "var(--site-header-height, 4.75rem)" }}
          onClick={(event) => {
            const target = event.target as HTMLElement;
            if (target.closest("a") || target.closest("[data-locale-switch] button")) {
              closeMenu({ restoreFocus: false });
            }
          }}
          onSubmit={() => closeMenu({ restoreFocus: false })}
        >
          <h2 id={titleId} className="sr-only">
            {t("menu")}
          </h2>
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-1 px-3 py-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
            <MotionRow open={open} index={1}>
              <MenuLink href="/location">{t("location")}</MenuLink>
            </MotionRow>
            <MotionRow open={open} index={2}>
              <MenuLink href="/wholesale">{t("wholesale")}</MenuLink>
            </MotionRow>
            <MotionRow open={open} index={3}>
              {account}
            </MotionRow>
            <MotionRow open={open} index={4}>
              <LocaleSwitcher variant="panel" />
            </MotionRow>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function MotionRow({
  open,
  index,
  children,
}: {
  open: boolean;
  index: number;
  children: React.ReactNode;
}) {
  return (
    <div
      data-open={open ? "true" : "false"}
      className="translate-y-2 opacity-0 transition-[opacity,transform] duration-300 ease-out data-[open=true]:translate-y-0 data-[open=true]:opacity-100 motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none"
      style={{ transitionDelay: open ? `${index * 40}ms` : "0ms" }}
    >
      {children}
    </div>
  );
}
```

## AccountMenu
- Path: `src/components/layout/account-menu.tsx`
- Signed-out Sign in, or Orders / Admin / Sign out. Variants: bar and panel.

```tsx
import { getTranslations } from "next-intl/server";

import { MenuLink } from "@/components/layout/menu-link";
import { headerItemClass, menuRowClass } from "@/components/layout/nav-styles";
import { getCurrentSession } from "@/lib/auth/session";
import { Link } from "@/lib/i18n/navigation";
import { signOutAction } from "@/server/actions";

export async function AccountMenu({ variant = "bar" }: { variant?: "bar" | "panel" }) {
  const t = await getTranslations("Nav");
  const session = await getCurrentSession();

  if (variant === "panel") {
    return (
      <div className="mt-6 flex flex-col gap-1 border-t border-border pt-6">
        {!session ? (
          <MenuLink href="/sign-in">{t("signIn")}</MenuLink>
        ) : (
          <>
            <MenuLink href="/account/orders">{t("orders")}</MenuLink>
            {session.user.role === "admin" ? (
              <MenuLink href="/admin/products" tone="brand">
                {t("admin")}
              </MenuLink>
            ) : null}
            <form action={signOutAction}>
              <button type="submit" className={menuRowClass}>
                {t("signOut")}
              </button>
            </form>
          </>
        )}
      </div>
    );
  }

  if (!session) {
    return (
      <Link href="/sign-in" className={headerItemClass}>
        {t("signIn")}
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-1">
      <Link href="/account/orders" className={headerItemClass}>
        {t("orders")}
      </Link>
      {session.user.role === "admin" ? (
        <Link href="/admin/products" className={headerItemClass}>
          {t("admin")}
        </Link>
      ) : null}
      <form action={signOutAction}>
        <button type="submit" className={`${headerItemClass} border border-white/40`}>
          {t("signOut")}
        </button>
      </form>
    </div>
  );
}
```

## CartLink
- Path: `src/components/layout/cart-link.tsx`
- Cart icon plus live item count.

```tsx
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
```

## LocaleSwitcher
- Path: `src/components/layout/locale-switcher.tsx`
- English / Español toggle. Variants: bar and panel.

```tsx
"use client";

import { useLocale, useTranslations } from "next-intl";

import { usePathname, useRouter } from "@/lib/i18n/navigation";
import { routing, type Locale } from "@/lib/i18n/routing";

export function LocaleSwitcher({ variant = "bar" }: { variant?: "bar" | "panel" }) {
  const t = useTranslations("Nav");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const nextLocale: Locale = locale === "es" ? "en" : "es";

  return (
    <div
      className={
        variant === "panel"
          ? "mt-6 flex flex-col gap-2 border-t border-border px-4 pt-6"
          : "flex shrink-0 items-center gap-1"
      }
      role="group"
      aria-label={t("language")}
      data-locale-switch={variant === "panel" ? "" : undefined}
    >
      {variant === "panel" ? (
        <p className="text-sm font-medium text-muted-foreground">{t("language")}</p>
      ) : null}
      <div className={variant === "panel" ? "grid grid-cols-2 gap-2" : "contents"}>
        {routing.locales.map((item) => {
          const active = item === locale;
          const label = item === "en" ? t("switchToEnglish") : t("switchToSpanish");
          return (
            <button
              key={item}
              type="button"
              aria-pressed={active}
              className={
                variant === "panel"
                  ? `inline-flex min-h-14 items-center justify-center rounded-md px-4 text-lg font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                      active ? "bg-brand text-white" : "bg-muted text-foreground hover:bg-secondary"
                    }`
                  : `inline-flex h-11 items-center rounded-md px-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                      active ? "bg-brand text-white" : "text-white hover:bg-white/10"
                    }`
              }
              onClick={() => {
                if (!active) {
                  router.replace(pathname, { locale: item });
                }
              }}
            >
              {label}
            </button>
          );
        })}
      </div>
      <span className="sr-only">{nextLocale}</span>
    </div>
  );
}
```

## MenuLink
- Path: `src/components/layout/menu-link.tsx`
- Large mobile-menu row that marks the current route.

```tsx
"use client";

import { cn } from "cn";

import { menuRowClass } from "@/components/layout/nav-styles";
import { Link, usePathname } from "@/lib/i18n/navigation";

export function MenuLink({
  href,
  tone = "default",
  children,
}: {
  href: "/location" | "/wholesale" | "/sign-in" | "/account/orders" | "/admin/products";
  tone?: "default" | "brand";
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        menuRowClass,
        active ? "bg-secondary text-primary" : tone === "brand" ? "text-brand" : "text-foreground",
      )}
    >
      {children}
    </Link>
  );
}
```

## nav styles
- Path: `src/components/layout/nav-styles.ts`
- Shared class strings for header items and menu rows.

```ts
export const headerItemClass =
  "inline-flex h-11 shrink-0 items-center rounded-md px-3 text-sm font-medium whitespace-nowrap text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

export const menuRowClass =
  "flex min-h-14 w-full items-center rounded-md border-0 bg-transparent px-4 text-left text-2xl font-medium text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
```

