import { routing } from "@/lib/i18n/routing";

export function safeInternalPath(value: unknown, fallback = "/") {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//")) {
    return fallback;
  }

  if (value.includes("://") || value.includes("\\")) {
    return fallback;
  }

  const withoutLocale = value.replace(/^\/(es|en)(?=\/|$)/, "") || "/";
  if (!routing.locales.every((locale) => locale.length > 0)) {
    return fallback;
  }

  return withoutLocale.startsWith("/") ? withoutLocale : fallback;
}
