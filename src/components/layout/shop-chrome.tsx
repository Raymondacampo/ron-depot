"use client";

import type { ReactNode } from "react";

import { usePathname } from "@/lib/i18n/navigation";

function isWholesalePath(pathname: string) {
  return pathname === "/wholesale" || pathname.startsWith("/wholesale/");
}

export function ShopChrome({
  header,
  logoHeader,
  footer,
  cartNotice,
  search,
  children,
}: {
  header: ReactNode;
  logoHeader: ReactNode;
  footer: ReactNode;
  cartNotice: ReactNode;
  search: ReactNode;
  children: ReactNode;
}) {
  const wholesale = isWholesalePath(usePathname());

  return (
    <>
      {wholesale ? logoHeader : header}
      <main id="content" className="flex flex-1 flex-col">
        {children}
      </main>
      {wholesale ? null : footer}
      {wholesale ? null : cartNotice}
      {wholesale ? null : search}
    </>
  );
}
