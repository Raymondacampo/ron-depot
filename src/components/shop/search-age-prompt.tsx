"use client";

import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { setAgeAction } from "@/server/actions";

export function SearchAgePrompt() {
  const t = useTranslations("Age");

  return (
    <div className="px-1 py-3">
      <p className="text-lg font-semibold text-foreground">{t("title")}</p>
      <p className="mt-2 text-sm text-muted-foreground">{t("body")}</p>
      <div className="mt-4 grid gap-3">
        <form action={setAgeAction}>
          <input type="hidden" name="choice" value="ok" />
          <Button type="submit" className="w-full">
            {t("yes")}
          </Button>
        </form>
        <form action={setAgeAction}>
          <input type="hidden" name="choice" value="under" />
          <Button type="submit" variant="outline" className="w-full">
            {t("no")}
          </Button>
        </form>
      </div>
    </div>
  );
}
