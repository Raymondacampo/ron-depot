"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { cn } from "cn";

import { SearchAgePrompt } from "@/components/shop/search-age-prompt";
import { SearchProductCard } from "@/components/shop/search-product-card";
import { usePathname } from "@/lib/i18n/navigation";
import { rankSearchResults, type SearchableProduct } from "@/lib/search";

const DESKTOP_QUERY = "(min-width: 768px)";
const VIEWPORT_INSET_PX = 16;
const HEADER_GAP_PX = 12;
const DESKTOP_EXPANDED_PX = 28 * 16;
const SCROLL_DELTA_PX = 8;

function mobileSearchTop() {
  const header = document.querySelector<HTMLElement>("[data-site-header]");
  const headerBottom = header?.getBoundingClientRect().bottom ?? 0;
  if (headerBottom <= 0) {
    return VIEWPORT_INSET_PX;
  }
  return Math.max(VIEWPORT_INSET_PX, Math.round(headerBottom + HEADER_GAP_PX));
}

function desktopExpandedWidth() {
  return Math.min(DESKTOP_EXPANDED_PX, window.innerWidth - VIEWPORT_INSET_PX * 2);
}

function trapFocus(container: HTMLElement, event: KeyboardEvent) {
  if (event.key !== "Tab") {
    return;
  }
  const focusable = [
    ...container.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  ].filter((element) => element.getClientRects().length > 0);
  if (focusable.length === 0) {
    return;
  }
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

export function ProductSearch({
  ageOk,
  products,
}: {
  ageOk: boolean;
  products: SearchableProduct[];
}) {
  const t = useTranslations("Search");
  const categories = useTranslations("Categories");
  const locale = useLocale();
  const pathname = usePathname();
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const fieldRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const overlayInputRef = useRef<HTMLInputElement>(null);
  const lastScrollY = useRef(0);
  const [desktop, setDesktop] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileTop, setMobileTop] = useState(VIEWPORT_INSET_PX);
  const [mobileExpanded, setMobileExpanded] = useState(true);
  const [overlayOpen, setOverlayOpen] = useState(false);
  const [desktopActive, setDesktopActive] = useState(false);
  const [hugWidth, setHugWidth] = useState<number | null>(null);
  const [expandedWidth, setExpandedWidth] = useState(DESKTOP_EXPANDED_PX);
  const [query, setQuery] = useState("");
  const [searchPath, setSearchPath] = useState(pathname);

  if (searchPath !== pathname) {
    setSearchPath(pathname);
    setOverlayOpen(false);
    setDesktopActive(false);
    setQuery("");
    setMobileExpanded(true);
  }

  const hidden =
    pathname.startsWith("/admin") ||
    pathname.startsWith("/age-restricted") ||
    pathname === "/wholesale" ||
    pathname.startsWith("/wholesale/");

  const results = useMemo(
    () =>
      rankSearchResults(products, query, {
        locale,
        categoryLabel: (slug) => categories(slug as Parameters<typeof categories>[0]),
        offersLabel: categories("ofertas"),
      }),
    [categories, locale, products, query],
  );

  const closeDesktop = useCallback(() => {
    setDesktopActive(false);
    setQuery("");
  }, []);

  const closeOverlay = useCallback(() => {
    setOverlayOpen(false);
    setQuery("");
  }, []);

  const openOverlay = useCallback(() => {
    setMobileExpanded(true);
    setOverlayOpen(true);
  }, []);

  useLayoutEffect(() => {
    const media = window.matchMedia(DESKTOP_QUERY);
    const syncViewport = () => {
      setDesktop(media.matches);
      setExpandedWidth(desktopExpandedWidth());
      if (!media.matches) {
        setMobileTop(mobileSearchTop());
      }
    };
    syncViewport();
    media.addEventListener("change", syncViewport);
    window.addEventListener("resize", syncViewport);
    return () => {
      media.removeEventListener("change", syncViewport);
      window.removeEventListener("resize", syncViewport);
    };
  }, []);

  useLayoutEffect(() => {
    if (desktop || overlayOpen) {
      return;
    }
    const update = () => setMobileTop(mobileSearchTop());
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [desktop, overlayOpen]);

  useEffect(() => {
    const syncMenu = () => {
      setMenuOpen(document.documentElement.classList.contains("menu-open"));
    };
    syncMenu();
    const observer = new MutationObserver(syncMenu);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (desktop) {
      return;
    }
    lastScrollY.current = window.scrollY;
    const onScroll = () => {
      if (overlayOpen) {
        return;
      }
      const nextY = window.scrollY;
      const delta = nextY - lastScrollY.current;
      if (delta > SCROLL_DELTA_PX) {
        setMobileExpanded(false);
      } else if (delta < -SCROLL_DELTA_PX) {
        setMobileExpanded(true);
      }
      lastScrollY.current = nextY;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [desktop, overlayOpen]);

  useEffect(() => {
    if (!desktopActive) {
      return;
    }
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        closeDesktop();
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeDesktop();
      }
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [closeDesktop, desktopActive]);

  useEffect(() => {
    if (!overlayOpen) {
      document.documentElement.classList.remove("search-open");
      return;
    }
    document.documentElement.classList.add("search-open");
    const frame = window.requestAnimationFrame(() => overlayInputRef.current?.focus());
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeOverlay();
        return;
      }
      if (overlayRef.current) {
        trapFocus(overlayRef.current, event);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      window.cancelAnimationFrame(frame);
      document.documentElement.classList.remove("search-open");
      document.removeEventListener("keydown", onKey);
    };
  }, [closeOverlay, overlayOpen]);

  useEffect(() => {
    if (desktopActive) {
      inputRef.current?.focus();
    }
  }, [desktopActive]);

  useLayoutEffect(() => {
    if (!desktop || desktopActive || !fieldRef.current) {
      return;
    }
    setHugWidth(Math.ceil(fieldRef.current.getBoundingClientRect().width));
  }, [desktop, desktopActive, t]);

  if (hidden || menuOpen) {
    return null;
  }

  const desktopWidth = desktopActive ? expandedWidth : hugWidth ?? undefined;

  const resultBody = !ageOk ? (
    <SearchAgePrompt />
  ) : query.trim() === "" ? (
    <p className="px-1 py-3 text-sm text-muted-foreground">{t("emptyHint")}</p>
  ) : results.length === 0 ? (
    <p className="px-1 py-3 text-sm text-muted-foreground">{t("noResults", { query: query.trim() })}</p>
  ) : (
    <ul id={listId} role="listbox" aria-label={t("results")} className="divide-y divide-border">
      {results.map((product) => (
        <li key={product.id} role="option">
          <SearchProductCard
            product={product}
            onNavigate={() => {
              closeDesktop();
              closeOverlay();
            }}
          />
        </li>
      ))}
    </ul>
  );

  return (
    <>
      <div
        ref={rootRef}
        className="fixed right-4 bottom-4 z-40 hidden flex-col items-end transition-[width] duration-300 ease-out motion-reduce:transition-none md:flex"
        style={{ width: desktopWidth }}
      >
        <div
          ref={fieldRef}
          className={cn(
            "flex h-12 items-center border border-border bg-card text-foreground shadow-[0_8px_20px_rgb(1_6_44_/_0.12)]",
            desktopActive
              ? "w-full rounded-t-2xl rounded-b-none px-3 transition-[width] duration-300 ease-out motion-reduce:transition-none"
              : "w-max cursor-pointer rounded-full px-3 transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-lg motion-reduce:transition-none motion-reduce:hover:translate-y-0",
          )}
        >
          {desktopActive ? (
            <>
              <Search aria-hidden="true" className="size-5 shrink-0 text-stage" />
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t("placeholder")}
                aria-label={t("label")}
                aria-autocomplete="list"
                aria-controls={listId}
                aria-expanded="true"
                role="combobox"
                className="ml-2 h-11 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
              />
            </>
          ) : (
            <button
              type="button"
              className="flex h-11 cursor-pointer items-center gap-2 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              aria-label={t("label")}
              onClick={() => setDesktopActive(true)}
            >
              <Search aria-hidden="true" className="size-5 shrink-0 text-stage" />
              <span className="pr-1 text-base text-muted-foreground">{t("placeholder")}</span>
            </button>
          )}
        </div>
        <div
          className={cn(
            "grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none",
            desktopActive ? "w-full grid-rows-[1fr]" : "w-0 grid-rows-[0fr]",
          )}
        >
          <div className="min-h-0 overflow-hidden">
            <div className="h-[min(24rem,50vh)] overflow-y-auto rounded-b-2xl rounded-t-none border border-t-0 border-border bg-card px-2 pt-2 pb-2 shadow-[0_10px_28px_rgb(1_6_44_/_0.12)]">
              {desktopActive ? resultBody : null}
            </div>
          </div>
        </div>
      </div>

      {overlayOpen ? null : (
        <div className="fixed left-4 z-40 md:hidden" style={{ top: mobileTop }}>
          <button
            type="button"
            className={cn(
              "inline-flex h-12 max-w-[calc(100vw-2rem)] items-center overflow-hidden rounded-full border border-border bg-card text-foreground shadow-[0_8px_20px_rgb(1_6_44_/_0.12)] transition-[padding] duration-300 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
              mobileExpanded ? "px-3" : "justify-center px-3.5",
            )}
            aria-label={mobileExpanded ? t("label") : t("open")}
            onClick={mobileExpanded ? openOverlay : () => setMobileExpanded(true)}
          >
            <Search aria-hidden="true" className="size-5 shrink-0 text-stage" />
            <span
              aria-hidden={!mobileExpanded}
              className={cn(
                "overflow-hidden whitespace-nowrap transition-[max-width,opacity,margin] duration-300 ease-out motion-reduce:transition-none",
                mobileExpanded
                  ? "ml-2 max-w-[calc(100vw-5.5rem)] opacity-100"
                  : "ml-0 max-w-0 opacity-0",
              )}
            >
              <span className="block truncate pr-1 text-base text-muted-foreground">{t("placeholder")}</span>
            </span>
          </button>
        </div>
      )}

      {overlayOpen ? (
        <div
          ref={overlayRef}
          role="dialog"
          aria-modal="true"
          aria-label={t("label")}
          className="fixed inset-0 z-50 flex flex-col bg-card md:hidden"
        >
          <div className="flex items-center gap-2 border-b border-border px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3">
            <label className="flex h-12 min-w-0 flex-1 items-center gap-2 rounded-full border border-border bg-card px-3">
              <Search aria-hidden="true" className="size-5 shrink-0 text-stage" />
              <input
                ref={overlayInputRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t("placeholder")}
                aria-label={t("label")}
                className="h-11 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
              />
            </label>
            <button
              type="button"
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              aria-label={t("close")}
              onClick={closeOverlay}
            >
              <X aria-hidden="true" className="size-6" />
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">{resultBody}</div>
        </div>
      ) : null}
    </>
  );
}
