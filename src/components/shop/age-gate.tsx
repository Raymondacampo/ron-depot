"use client";

import { useTranslations } from "next-intl";

import { pageTitleClass, panelClass } from "@/components/shop/shop-styles";
import { Button } from "@/components/ui/button";
import { cn } from "cn";
import { setAgeAction } from "@/server/actions";

export function AgeGate() {
  const t = useTranslations("Age");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background p-4">
      <div className={cn(panelClass, "w-full max-w-lg p-6")}>
        <h1 className={cn(pageTitleClass, "text-balance")}>{t("title")}</h1>
        <p className="mt-3 text-base text-muted-foreground">{t("body")}</p>
        <div className="mt-6 grid gap-3">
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
    </div>
  );
}
