"use client";

import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { useRouter } from "@/lib/i18n/navigation";
import { setAgeAction } from "@/server/actions";

export function AgeGate() {
  const t = useTranslations("Age");
  const router = useRouter();

  async function confirm(formData: FormData) {
    await setAgeAction(formData);
    router.refresh();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-lg rounded-lg border border-border bg-card p-6">
        <h1 className="text-3xl font-semibold text-balance">{t("title")}</h1>
        <p className="mt-3 text-base text-muted-foreground">{t("body")}</p>
        <div className="mt-6 grid gap-3">
          <form action={confirm}>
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
