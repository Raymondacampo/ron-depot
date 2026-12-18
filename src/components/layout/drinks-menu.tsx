"use client";

import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { cn } from "cn";

import { headerItemClass } from "@/components/layout/nav-styles";
import { CATEGORIES, OFFERS_SLUG } from "@/lib/catalog";
import { Link, usePathname } from "@/lib/i18n/navigation";

const CLOSE_DELAY = 120;
const MOTION_MS = 300;

const rowClassName = cn(headerItemClass, "w-full aria-[current=page]:bg-white/10");

const shelves = [OFFERS_SLUG, ...CATEGORIES.map((category) => category.slug)] as const;

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function DrinksMenu() {
  const t = useTranslations("Nav");
  const labels = useTranslations("Categories");
  const catalog = useTranslations("Catalog");
  const pathname = usePathname();
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<number | null>(null);
  const hideTimer = useRef<number | null>(null);
  const focusOnOpen = useRef(false);
  const [present, setPresent] = useState(false);
  const [open, setOpen] = useState(false);
  const [menuPath, setMenuPath] = useState(pathname);

  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setOpen(false);
    setPresent(false);
  }

  const clearCloseTimer = useCallback(() => {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }, []);

  const clearHideTimer = useCallback(() => {
    if (hideTimer.current !== null) {
      window.clearTimeout(hideTimer.current);
      hideTimer.current = null;
    }
  }, []);

  const hide = useCallback(() => {
    clearCloseTimer();
    setOpen(false);
    clearHideTimer();
    hideTimer.current = window.setTimeout(
      () => setPresent(false),
      prefersReducedMotion() ? 0 : MOTION_MS,
    );
  }, [clearCloseTimer, clearHideTimer]);

  const show = useCallback(() => {
    clearCloseTimer();
    clearHideTimer();
    setPresent(true);
    if (prefersReducedMotion()) {
      setOpen(true);
      return;
    }
    requestAnimationFrame(() => {
      requestAnimationFrame(() => setOpen(true));
    });
  }, [clearCloseTimer, clearHideTimer]);

  const scheduleHide = useCallback(() => {
    clearCloseTimer();
    closeTimer.current = window.setTimeout(() => {
      const active = document.activeElement;
      const inside = rootRef.current?.contains(active) ?? false;
      hide();
      if (inside && active !== buttonRef.current) {
        buttonRef.current?.focus();
      }
    }, CLOSE_DELAY);
  }, [clearCloseTimer, hide]);

  useEffect(() => {
    clearCloseTimer();
    clearHideTimer();
  }, [pathname, clearCloseTimer, clearHideTimer]);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");
    const onChange = () => {
      if (media.matches) hide();
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [hide]);

  useEffect(() => {
    return () => {
      clearCloseTimer();
      clearHideTimer();
    };
  }, [clearCloseTimer, clearHideTimer]);

  useEffect(() => {
    if (!open || !focusOnOpen.current) return;
    focusOnOpen.current = false;
    const frame = requestAnimationFrame(() => {
      rootRef.current?.querySelector<HTMLElement>("a[href]")?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [open]);

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) hide();
    }

    function onKeyDown(event: KeyboardEvent) {
      const root = rootRef.current;
      if (!root?.contains(document.activeElement)) return;
      if (document.activeElement === buttonRef.current) return;

      if (event.key === "Escape") {
        event.preventDefault();
        hide();
        buttonRef.current?.focus();
        return;
      }

      const items = [...root.querySelectorAll<HTMLElement>("a[href]")];
      if (items.length === 0) return;
      const current = items.findIndex((item) => item === document.activeElement);
      const horizontal = event.key === "ArrowRight" || event.key === "ArrowLeft";
      const vertical = event.key === "ArrowDown" || event.key === "ArrowUp";

      if (horizontal || vertical) {
        event.preventDefault();
        const forward = event.key === "ArrowRight" || event.key === "ArrowDown";
        const next =
          current === -1
            ? forward
              ? 0
              : items.length - 1
            : (current + (forward ? 1 : -1) + items.length) % items.length;
        items[next]?.focus();
      } else if (event.key === "Home") {
        event.preventDefault();
        items[0]?.focus();
      } else if (event.key === "End") {
        event.preventDefault();
        items[items.length - 1]?.focus();
      }
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, hide]);

  function openFromKeyboard() {
    focusOnOpen.current = true;
    show();
    if (open) {
      focusOnOpen.current = false;
      rootRef.current?.querySelector<HTMLElement>("a[href]")?.focus();
    }
  }

  return (
    <div
      ref={rootRef}
      className="relative"
      onPointerEnter={show}
      onPointerLeave={scheduleHide}
      onBlur={(event) => {
        if (!rootRef.current?.contains(event.relatedTarget as Node)) hide();
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        className={cn(headerItemClass, "gap-1", open && "bg-white/10")}
        aria-expanded={open}
        aria-controls={menuId}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openFromKeyboard();
          } else if (event.key === "Escape" && open) {
            event.preventDefault();
            hide();
          }
        }}
      >
        {t("drinks")}
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "size-4 transition-transform duration-200 motion-reduce:transition-none",
            open && "rotate-180",
          )}
        />
      </button>
      {present ? (
        <div
          id={menuId}
          data-open={open ? "true" : "false"}
          className={cn(
            "absolute top-full left-0 z-50 min-w-44 pt-1 transition duration-300 ease-out motion-reduce:transition-none",
            open
              ? "translate-y-0 opacity-100"
              : "pointer-events-none -translate-y-1 opacity-0 motion-reduce:translate-y-0",
          )}
        >
          <ul aria-label={catalog("nav")} className="border border-white/30 bg-stage p-1 shadow-xl">
            {shelves.map((slug) => {
              const href = `/catalog/${slug}` as const;
              return (
                <li key={slug}>
                  <Link
                    href={href}
                    aria-current={pathname === href ? "page" : undefined}
                    className={rowClassName}
                  >
                    {labels(slug)}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
