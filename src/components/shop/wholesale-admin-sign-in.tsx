"use client";

import { useTranslations } from "next-intl";

import { panelClass } from "@/components/shop/shop-styles";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "cn";

export function WholesaleAdminSignIn() {
  const t = useTranslations("Wholesale");

  return (
    <form
      className={cn(panelClass, "grid gap-4 p-4")}
      onSubmit={(event) => {
        event.preventDefault();
      }}
    >
      <div className="grid gap-2">
        <Label htmlFor="wholesale-email">{t("email")}</Label>
        <Input id="wholesale-email" name="email" type="email" autoComplete="username" />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="wholesale-password">{t("password")}</Label>
        <Input id="wholesale-password" name="password" type="password" autoComplete="current-password" />
      </div>
      <Button type="submit" variant="commit">
        {t("submit")}
      </Button>
    </form>
  );
}
