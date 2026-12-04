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
