"use client";

import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CATEGORIES } from "@/lib/catalog";
import { saveProductAction, type FormState } from "@/server/actions";

type VariantDraft = {
  id?: string;
  sizeLabel: string;
  price: string;
  offerPrice: string;
  stock: number;
  isActive: boolean;
};

type ProductDraft = {
  id?: string;
  slug: string;
  categorySlug: string;
  brand: string;
  name: string;
  descriptionEs: string;
  descriptionEn: string;
  isActive: boolean;
  isOnOffer: boolean;
  offersOnly: boolean;
  variants: VariantDraft[];
};

const initialState: FormState = {};

function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function ProductForm({ product }: { product?: ProductDraft }) {
  const t = useTranslations("Admin");
  const categories = useTranslations("Categories");
  const [state, action, pending] = useActionState(saveProductAction, initialState);
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [onOffer, setOnOffer] = useState(product?.isOnOffer ?? false);
  const [offersOnly, setOffersOnly] = useState(product?.offersOnly ?? false);
  const [categorySlug, setCategorySlug] = useState(product?.categorySlug || CATEGORIES[0].slug);
  const [variants, setVariants] = useState<VariantDraft[]>(
    product?.variants ?? [{ sizeLabel: "750 ml", price: "100.00", offerPrice: "", stock: 0, isActive: true }],
  );

  return (
    <form action={action} className="grid gap-4">
      {product?.id ? <input type="hidden" name="id" value={product.id} /> : null}
      <input type="hidden" name="variants" value={JSON.stringify(variants)} />
      {state.error ? (
        <p role="alert" className="rounded-md border border-brand px-3 py-2 text-sm">
          {state.error}
        </p>
      ) : null}
      <div className="grid gap-2">
        <Label htmlFor="name">{t("name")}</Label>
        <Input
          id="name"
          name="name"
          defaultValue={product?.name}
          required
          onBlur={(event) => {
            if (!slug) {
              setSlug(slugify(event.target.value));
            }
          }}
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="slug">{t("slug")}</Label>
        <Input id="slug" name="slug" value={slug} onChange={(event) => setSlug(slugify(event.target.value))} required />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="brand">{t("brand")}</Label>
        <Input id="brand" name="brand" defaultValue={product?.brand} required />
      </div>
      {offersOnly ? null : (
        <div className="grid gap-2">
          <Label htmlFor="categorySlug">{t("category")}</Label>
          <select
            id="categorySlug"
            name="categorySlug"
            value={categorySlug}
            onChange={(event) => setCategorySlug(event.target.value)}
            className="h-11 rounded-lg border border-input bg-card px-3 text-base"
          >
            {CATEGORIES.map((category) => (
              <option key={category.slug} value={category.slug}>
                {categories(category.slug)}
              </option>
            ))}
          </select>
        </div>
      )}
      <div className="grid gap-2">
        <Label htmlFor="descriptionEs">{t("descriptionEs")}</Label>
        <Textarea id="descriptionEs" name="descriptionEs" className="min-h-28 bg-card text-base" defaultValue={product?.descriptionEs} required />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="descriptionEn">{t("descriptionEn")}</Label>
        <Textarea id="descriptionEn" name="descriptionEn" className="min-h-28 bg-card text-base" defaultValue={product?.descriptionEn} required />
      </div>
      <label className="flex min-h-11 items-center gap-3 text-sm">
        <input type="checkbox" name="isActive" defaultChecked={product?.isActive ?? true} />
        {t("active")}
      </label>
      <label className="flex min-h-11 items-center gap-3 text-sm">
        <input
          type="checkbox"
          name="isOnOffer"
          checked={onOffer}
          onChange={(event) => {
            const next = event.target.checked;
            setOnOffer(next);
            if (!next) {
              setOffersOnly(false);
            }
          }}
        />
        {t("onOffer")}
      </label>
      <label className="flex min-h-11 items-center gap-3 text-sm">
        <input
          type="checkbox"
          name="offersOnly"
          checked={offersOnly}
          onChange={(event) => {
            const next = event.target.checked;
            setOffersOnly(next);
            if (next) {
              setOnOffer(true);
            }
          }}
        />
        {t("offersOnly")}
      </label>
      <fieldset className="grid gap-3">
        <legend className="font-semibold">{t("sizes")}</legend>
        {variants.map((variant, index) => (
          <div key={variant.id ?? index} className="grid gap-3 rounded-lg border border-border p-3 md:grid-cols-4">
            <div className="grid gap-2">
              <Label htmlFor={`size-${index}`}>{t("size")}</Label>
              <Input
                id={`size-${index}`}
                value={variant.sizeLabel}
                onChange={(event) =>
                  setVariants((current) =>
                    current.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, sizeLabel: event.target.value } : item,
                    ),
                  )
                }
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor={`price-${index}`}>{t("price")}</Label>
              <Input
                id={`price-${index}`}
                value={variant.price}
                onChange={(event) =>
                  setVariants((current) =>
                    current.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, price: event.target.value } : item,
                    ),
                  )
                }
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor={`offer-${index}`}>{t("offerPrice")}</Label>
              <Input
                id={`offer-${index}`}
                value={variant.offerPrice}
                onChange={(event) =>
                  setVariants((current) =>
                    current.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, offerPrice: event.target.value } : item,
                    ),
                  )
                }
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor={`stock-${index}`}>{t("stock")}</Label>
              <Input
                id={`stock-${index}`}
                type="number"
                min={0}
                value={variant.stock}
                onChange={(event) =>
                  setVariants((current) =>
                    current.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, stock: Number(event.target.value) } : item,
                    ),
                  )
                }
              />
            </div>
            <label className="flex items-end gap-2 pb-2 text-sm">
              <input
                type="checkbox"
                checked={variant.isActive}
                onChange={(event) =>
                  setVariants((current) =>
                    current.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, isActive: event.target.checked } : item,
                    ),
                  )
                }
              />
              {t("active")}
            </label>
            {variants.length > 1 ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => setVariants((current) => current.filter((_, itemIndex) => itemIndex !== index))}
              >
                {t("removeSize")}
              </Button>
            ) : null}
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            setVariants((current) => [
              ...current,
              { sizeLabel: "", price: "", offerPrice: "", stock: 0, isActive: true },
            ])
          }
        >
          {t("addSize")}
        </Button>
      </fieldset>
      <Button type="submit" disabled={pending}>
        {t("save")}
      </Button>
    </form>
  );
}
