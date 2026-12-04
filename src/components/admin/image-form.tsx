"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { uploadProductImageAction, type FormState } from "@/server/actions";

const initialState: FormState = {};

export function ImageForm({
  productId,
  imageUrl,
  alt,
}: {
  productId: string;
  imageUrl: string;
  alt: string;
}) {
  const t = useTranslations("Admin");
  const [state, action, pending] = useActionState(uploadProductImageAction, initialState);

  return (
    <form action={action} className="grid gap-3 rounded-lg border border-border bg-card p-4">
      <input type="hidden" name="productId" value={productId} />
      <img src={imageUrl} alt={alt} className="h-40 w-40 rounded-md bg-muted object-contain" />
      <div className="grid gap-2">
        <Label htmlFor="image">{t("image")}</Label>
        <input id="image" name="image" type="file" accept="image/jpeg,image/png,image/webp" className="text-sm" required />
        <p className="text-sm text-muted-foreground">{t("imageHint")}</p>
      </div>
      {state.error ? (
        <p role="alert" className="rounded-md border border-brand px-3 py-2 text-sm">
          {state.error}
        </p>
      ) : null}
      {state.ok ? (
        <p role="status" className="text-sm">
          {state.ok}
        </p>
      ) : null}
      <Button type="submit" disabled={pending}>
        {t("upload")}
      </Button>
    </form>
  );
}
