"use client";

import { Menu, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { cn } from "cn";

import { CartLink } from "@/components/layout/cart-link";
import { LocaleSwitcher } from "@/components/layout/locale-switcher";
import { MenuLink } from "@/components/layout/menu-link";
import { CATEGORIES, OFFERS_SLUG } from "@/lib/catalog";
import { Link, usePathname } from "@/lib/i18n/navigation";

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
      <CartLink />
      {account}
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
              <CatalogMenu />
            </MotionRow>
            <MotionRow open={open} index={2}>
              <MenuLink href="/location">{t("location")}</MenuLink>
            </MotionRow>
            <MotionRow open={open} index={3}>
              <MenuLink href="/wholesale">{t("wholesale")}</MenuLink>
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

const categoryLinkClassName =
  "relative inline-flex whitespace-nowrap pb-1.5 font-anton text-3xl font-normal uppercase leading-none tracking-wide text-foreground transition-colors duration-150 hover:text-brand focus-visible:text-brand focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring motion-reduce:transition-none aria-[current=page]:text-brand after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:bg-brand after:opacity-0 aria-[current=page]:after:opacity-100";

function CatalogMenu() {
  const labels = useTranslations("Categories");
  const t = useTranslations("Catalog");
  const pathname = usePathname();

  return (
    <nav aria-label={t("nav")} className="mb-4 border-b border-border pb-6">
      <ul className="flex flex-col items-start gap-5 px-4">
        <li>
          <Link
            href={`/catalog/${OFFERS_SLUG}`}
            aria-current={pathname === `/catalog/${OFFERS_SLUG}` ? "page" : undefined}
            className={categoryLinkClassName}
          >
            {labels(OFFERS_SLUG)}
          </Link>
        </li>
        {CATEGORIES.map((category) => {
          const href = `/catalog/${category.slug}` as const;
          const isCurrent = pathname === href;

          return (
            <li key={category.slug}>
              <Link
                href={href}
                aria-current={isCurrent ? "page" : undefined}
                className={categoryLinkClassName}
              >
                {labels(category.slug)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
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
