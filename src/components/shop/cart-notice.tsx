"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Check, ShoppingCart, X } from "lucide-react";
import { useTranslations } from "next-intl";

import { useCart } from "@/components/shop/cart-provider";
import { buttonVariants } from "@/components/ui/button";
import { Link, usePathname } from "@/lib/i18n/navigation";
import { formatDop } from "@/lib/money";
import { cn } from "cn";

const NOTICE_MS = 60000;
const DESKTOP_QUERY = "(min-width: 768px)";
const VIEWPORT_INSET_PX = 16;
const HEADER_GAP_PX = 12;

function desktopNoticeTop() {
  if (!window.matchMedia(DESKTOP_QUERY).matches) {
    return null;
  }
  const header = document.querySelector<HTMLElement>("[data-site-header]");
  const headerBottom = header?.getBoundingClientRect().bottom ?? 0;
  if (headerBottom <= 0) {
    return VIEWPORT_INSET_PX;
  }
  return Math.max(VIEWPORT_INSET_PX, Math.round(headerBottom + HEADER_GAP_PX));
}

export function CartNotice() {
  const t = useTranslations("Cart");
  const pathname = usePathname();
  const { addNotice, dismissAddNotice, lines } = useCart();
  const addNoticeId = addNotice?.id ?? 0;
  const remainingRef = useRef(NOTICE_MS);
  const startedAtRef = useRef<number | null>(null);
  const timeoutRef = useRef<number | null>(null);
  const hoveringRef = useRef(false);
  const focusedRef = useRef(false);
  const [desktopTop, setDesktopTop] = useState<number | null>(null);
  const cartCount = lines.reduce((sum, line) => sum + line.quantity, 0);

  const clearTimer = () => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  const startTimer = (ms: number) => {
    clearTimer();
    remainingRef.current = ms;
    startedAtRef.current = Date.now();
    timeoutRef.current = window.setTimeout(() => {
      dismissAddNotice();
    }, ms);
  };

  const pauseTimer = () => {
    if (startedAtRef.current === null) {
      return;
    }
    remainingRef.current = Math.max(0, remainingRef.current - (Date.now() - startedAtRef.current));
    startedAtRef.current = null;
    clearTimer();
  };

  const resumeTimer = () => {
    if (hoveringRef.current || focusedRef.current || addNoticeId === 0) {
      return;
    }
    if (remainingRef.current <= 0) {
      dismissAddNotice();
      return;
    }
    startTimer(remainingRef.current);
  };

  useEffect(() => {
    if (pathname === "/cart") {
      dismissAddNotice();
    }
  }, [pathname, dismissAddNotice]);

  useEffect(() => {
    if (addNoticeId === 0) {
      clearTimer();
      startedAtRef.current = null;
      remainingRef.current = NOTICE_MS;
      hoveringRef.current = false;
      focusedRef.current = false;
      return;
    }

    remainingRef.current = NOTICE_MS;
    hoveringRef.current = false;
    focusedRef.current = false;
    startTimer(NOTICE_MS);
    return () => {
      clearTimer();
    };
  }, [addNoticeId, dismissAddNotice]);

  useLayoutEffect(() => {
    if (addNoticeId === 0) {
      setDesktopTop(null);
      return;
    }

    const update = () => {
      setDesktopTop(desktopNoticeTop());
    };

    update();
    const media = window.matchMedia(DESKTOP_QUERY);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    media.addEventListener("change", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      media.removeEventListener("change", update);
    };
  }, [addNoticeId]);

  if (!addNotice) {
    return null;
  }

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-50 md:inset-x-auto md:right-4 md:bottom-auto md:left-auto"
      style={desktopTop !== null ? { top: desktopTop } : undefined}
    >
      <div
        key={addNotice.id}
        className="cart-notice-in pointer-events-auto rounded-t-lg bg-card pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-4px_12px_rgb(0_0_0_/_0.08)] md:w-max md:max-w-[min(24rem,calc(100vw-2rem))] md:rounded-2xl md:border md:border-border md:pb-4 md:shadow-[0_10px_28px_rgb(0_0_0_/_0.12)]"
        onMouseEnter={() => {
          hoveringRef.current = true;
          pauseTimer();
        }}
        onMouseLeave={() => {
          hoveringRef.current = false;
          resumeTimer();
        }}
        onFocusCapture={() => {
          focusedRef.current = true;
          pauseTimer();
        }}
        onBlurCapture={(event) => {
          if (event.currentTarget.contains(event.relatedTarget as Node | null)) {
            return;
          }
          focusedRef.current = false;
          resumeTimer();
        }}
      >
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 pt-1 md:pt-1 md:mx-0 md:w-full md:max-w-none md:gap-4">
          <div className="w-full">
            <div className="flex items-start justify-between gap-2">
              <p role="status" className="flex min-h-11 items-center gap-3 text-base font-medium text-foreground">
                {t("addedNotice")}
              </p>
              <button
                type="button"
                className="-mr-2 inline-flex size-11 shrink-0 items-center justify-end text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                aria-label={t("dismissNotice")}
                onClick={() => dismissAddNotice()}
              >
                <X aria-hidden="true" className="size-7" />
              </button>
            </div>
            <hr className="mb-3 border-gray-100" />
            <div className="mt-1 grid grid-cols-[4.5rem_minmax(0,1fr)_auto] items-center gap-x-3">
              <img
                src={addNotice.imageUrl}
                alt={addNotice.productName}
                className="size-[4.5rem] object-contain"
              />
              <div className="min-w-0">
                <p className="truncate font-semibold leading-snug text-foreground">{addNotice.productName}</p>
                <p className="text-sm text-muted-foreground">{addNotice.sizeLabel}</p>
                <p className="text-sm text-muted-foreground">{t("addedQuantity", { count: addNotice.quantity })}</p>
              </div>
              <p className="self-start pt-0.5 text-sm font-medium tabular-nums text-foreground">
                {formatDop(addNotice.priceCents)}
              </p>
            </div>
          </div>
          <Link
            href="/cart"
            aria-label={`${t("viewCart")} ${cartCount}`}
            className={cn(buttonVariants({ variant: "quiet" }), "mx-auto w-fit self-start border-border")}
            onClick={() => dismissAddNotice()}
          >
            <span className="relative" aria-hidden="true">
              <ShoppingCart className="size-5" />
              <span className="absolute -top-2 -right-2.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-xs leading-none font-semibold text-white tabular-nums">
                {cartCount}
              </span>
            </span>
            {t("viewCart")}
          </Link>
        </div>
      </div>
    </div>
  );
}
