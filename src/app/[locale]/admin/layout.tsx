import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { LoadingLabel } from "@/components/shop/loading-label";
import { getCurrentSession } from "@/lib/auth/session";
import { Link } from "@/lib/i18n/navigation";
import { redirectTo } from "@/lib/redirect";

async function AdminGuard({ children }: { children: React.ReactNode }) {
  const session = await getCurrentSession();
  const locale = await getLocale();
  if (!session) {
    redirectTo("/sign-in?next=/admin/products", locale);
  }
  if (session.user.role !== "admin") {
    redirectTo("/", locale);
  }

  const t = await getTranslations("Admin");

  return (
    <div>
      <nav className="border-b border-border bg-card">
        <div className="mx-auto flex w-full max-w-6xl gap-4 px-4 py-3 text-sm font-medium">
          <Link href="/admin/products" className="inline-flex h-11 items-center">
            {t("products")}
          </Link>
          <Link href="/admin/orders" className="inline-flex h-11 items-center">
            {t("orders")}
          </Link>
        </div>
      </nav>
      {children}
    </div>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-8"><LoadingLabel /></div>}>
      <AdminGuard>{children}</AdminGuard>
    </Suspense>
  );
}
