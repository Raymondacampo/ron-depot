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
