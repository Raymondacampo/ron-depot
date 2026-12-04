import createMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";

import { AGE_COOKIE } from "@/lib/catalog";
import { routing } from "@/lib/i18n/routing";

const handleI18nRouting = createMiddleware(routing);

const gatedPrefixes = ["/catalog", "/products", "/cart", "/checkout"];

export function proxy(request: NextRequest) {
  const match = request.nextUrl.pathname.match(/^\/(es|en)(\/.*)?$/);
  if (match) {
    const locale = match[1] ?? "es";
    const rest = match[2] ?? "/";
    const gated = gatedPrefixes.some((prefix) => rest === prefix || rest.startsWith(`${prefix}/`));
    if (gated && request.cookies.get(AGE_COOKIE)?.value === "under") {
      return NextResponse.redirect(new URL(`/${locale}/age-restricted`, request.url));
    }
  }

  return handleI18nRouting(request);
}

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
