"use client";

import { User } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useId, useRef, useState } from "react";

import { headerIconClass } from "@/components/layout/nav-styles";
import { Link, usePathname } from "@/lib/i18n/navigation";
import { signOutAction } from "@/server/actions";

const itemClass =
    "flex min-h-11 w-full items-center px-3 text-left text-sm font-medium text-popover-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function AccountDropdown({ isAdmin }: { isAdmin: boolean }) {
  const t = useTranslations("Nav");
  const pathname = usePathname();
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [openPath, setOpenPath] = useState(pathname);

  if (openPath !== pathname) {
    setOpenPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;

    const frame = requestAnimationFrame(() => {
      rootRef.current?.querySelector<HTMLElement>("[role='menuitem']")?.focus();
    });

    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        buttonRef.current?.focus();
        return;
      }

      if (event.key === "Tab") {
        setOpen(false);
        return;
      }

      const items = [...(rootRef.current?.querySelectorAll<HTMLElement>("[role='menuitem']") ?? [])];
      if (items.length === 0) return;
      const current = items.findIndex((item) => item === document.activeElement);

      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const next =
          current === -1
            ? event.key === "ArrowUp"
              ? items.length - 1
              : 0
            : (current + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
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
      cancelAnimationFrame(frame);
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        className={headerIconClass}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls={menuId}
        aria-label={t("account")}
        onClick={() => setOpen((value) => !value)}
      >
        <User aria-hidden="true" className="size-5" />
      </button>
      {open ? (
        <div
          id={menuId}
          role="menu"
          aria-label={t("account")}
          className="absolute top-[calc(100%+0.25rem)] right-0 z-50 min-w-44 border border-border bg-popover py-1"
        >
          <Link href="/account/orders" role="menuitem" className={itemClass} onClick={() => setOpen(false)}>
            {t("orders")}
          </Link>
          {isAdmin ? (
            <Link href="/admin/products" role="menuitem" className={itemClass} onClick={() => setOpen(false)}>
              {t("admin")}
            </Link>
          ) : null}
          <form action={signOutAction} role="none">
            <button type="submit" role="menuitem" className={itemClass}>
              {t("signOut")}
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}
