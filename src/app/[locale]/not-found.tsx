import { getTranslations } from "next-intl/server";

import { Link } from "@/lib/i18n/navigation";

export default async function NotFound() {
  const t = await getTranslations("Nav");

  return (
    <div className="mx-auto w-full max-w-xl px-4 py-16">
      <h1 className="text-3xl font-semibold">404</h1>
      <Link href="/" className="mt-4 inline-flex h-11 items-center font-medium text-primary">
        {t("home")}
      </Link>
    </div>
  );
}
