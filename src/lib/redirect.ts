import { redirect } from "@/lib/i18n/navigation";

export function redirectTo(href: string, locale: string): never {
  redirect({ href, locale });
  throw new Error("Redirect");
}
