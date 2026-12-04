import { getTranslations } from "next-intl/server";

import { Link } from "@/lib/i18n/navigation";

export async function SiteFooter() {
  const t = await getTranslations("Nav");

  return (
    <footer className="mt-auto border-t border-border bg-card">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap gap-4 px-4 py-6 text-sm">
        <Link href="/location" className="inline-flex h-11 items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
          {t("location")}
        </Link>
        <Link href="/wholesale" className="inline-flex h-11 items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
          {t("wholesale")}
        </Link>
        <a
          href="https://instagram.com/rondepot"
          className="inline-flex h-11 items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Instagram
        </a>
      </div>
    </footer>
  );
}
