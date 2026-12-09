"use server";

import { APIError } from "better-auth/api";
import { and, eq, gte, inArray, sql } from "drizzle-orm";
import { cookies, headers } from "next/headers";
import { getLocale, getTranslations } from "next-intl/server";
import { del, put } from "@vercel/blob";

import { auth } from "@/lib/auth/server";
import { getCurrentSession } from "@/lib/auth/session";
import { AGE_COOKIE } from "@/lib/catalog";
import { db } from "@/lib/db/client";
import {
  category,
  order,
  orderLine,
  product,
  productVariant,
  store,
} from "@/lib/db/schema";
import { parseDopToCents, resolvePrice } from "@/lib/money";
import { redirectTo } from "@/lib/redirect";
import { safeInternalPath } from "@/lib/paths";
import {
  ageChoiceSchema,
  checkoutSchema,
  forgotPasswordSchema,
  productInputSchema,
  resetPasswordSchema,
  signInSchema,
  signUpSchema,
  orderStatusSchema,
} from "@/lib/validators";
import { getCartVariants } from "@/server/catalog";

export type FormState = {
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
  ok?: string;
};

function fieldErrors(error: { flatten: () => { fieldErrors: Record<string, string[] | undefined> } }) {
  return error.flatten().fieldErrors;
}

async function requireAdminSession() {
  const session = await getCurrentSession();
  if (!session || session.user.role !== "admin") {
    const locale = await getLocale();
    redirectTo("/", locale);
  }
  return session;
}

export async function setAgeAction(formData: FormData) {
  const parsed = ageChoiceSchema.safeParse({
    choice: String(formData.get("choice") ?? ""),
    next: formData.get("next") ? String(formData.get("next")) : undefined,
  });
  if (!parsed.success) {
    return;
  }

  const jar = await cookies();
  jar.set(AGE_COOKIE, parsed.data.choice, {
    path: "/",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 365,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
  });

  if (parsed.data.choice === "under") {
    const locale = await getLocale();
    redirectTo("/age-restricted", locale);
  }
}

export async function clearAgeAction() {
  const jar = await cookies();
  jar.delete(AGE_COOKIE);
  const locale = await getLocale();
  redirectTo("/catalog/ron", locale);
}

export async function signInAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const t = await getTranslations("Auth");
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    next: formData.get("next") || undefined,
  });

  if (!parsed.success) {
    return { fieldErrors: fieldErrors(parsed.error), error: t("genericError") };
  }

  try {
    await auth.api.signInEmail({
      body: {
        email: parsed.data.email,
        password: parsed.data.password,
      },
      headers: await headers(),
    });
  } catch {
    return { error: t("invalid") };
  }

  const locale = await getLocale();
  redirectTo(safeInternalPath(parsed.data.next, "/account/orders"), locale);
}

export async function signUpAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const t = await getTranslations("Auth");
  const parsed = signUpSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    const errors = fieldErrors(parsed.error);
    return {
      fieldErrors: {
        name: errors.name ? [t("nameError")] : undefined,
        email: errors.email ? [t("emailError")] : undefined,
        password: errors.password ? [t("passwordError")] : undefined,
      },
    };
  }

  try {
    await auth.api.signUpEmail({
      body: {
        name: parsed.data.name,
        email: parsed.data.email,
        password: parsed.data.password,
      },
      headers: await headers(),
    });
  } catch (error) {
    if (error instanceof APIError && error.status === 422) {
      return { error: t("emailTaken") };
    }
    return { error: t("genericError") };
  }

  const locale = await getLocale();
  const next = safeInternalPath(formData.get("next"), "/account/orders");
  redirectTo(next, locale);
}

export async function signOutAction() {
  await auth.api.signOut({ headers: await headers() });
  const locale = await getLocale();
  redirectTo("/", locale);
}

export async function forgotPasswordAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const t = await getTranslations("Auth");
  const parsed = forgotPasswordSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) {
    return { fieldErrors: { email: [t("emailError")] } };
  }

  const locale = await getLocale();
  try {
    await auth.api.requestPasswordReset({
      body: {
        email: parsed.data.email,
        redirectTo: `/${locale}/reset-password`,
      },
      headers: await headers(),
    });
  } catch {
    return { error: t("genericError") };
  }

  return { ok: t("forgotSent") };
}

export async function resetPasswordAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const t = await getTranslations("Auth");
  const parsed = resetPasswordSchema.safeParse({
    token: formData.get("token"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      fieldErrors: {
        password: parsed.error.flatten().fieldErrors.password
          ? [t("passwordError")]
          : undefined,
        token: parsed.error.flatten().fieldErrors.token ? [t("invalidToken")] : undefined,
      },
    };
  }

  try {
    await auth.api.resetPassword({
      body: {
        newPassword: parsed.data.password,
        token: parsed.data.token,
      },
      headers: await headers(),
    });
  } catch {
    return { error: t("invalidToken") };
  }

  return { ok: t("resetDone") };
}

export async function getCartSnapshot(variantIds: string[]) {
  const ids = variantIds.filter((id) =>
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id),
  );
  const rows = await getCartVariants(ids);
  return rows
    .filter((row) => row.product.isActive)
    .map((row) => ({
      id: row.id,
      sizeLabel: row.sizeLabel,
      priceCents: resolvePrice(row.product.isOnOffer, row.priceCents, row.offerPriceCents).priceCents,
      stock: row.stock,
      isActive: row.isActive,
      productName: row.product.name,
      brand: row.product.brand,
      slug: row.product.slug,
      imageUrl: row.product.imageUrl,
    }));
}

class StockConflict extends Error {}

export async function placeOrderAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const t = await getTranslations("Checkout");
  const session = await getCurrentSession();
  const locale = await getLocale();

  if (!session) {
    redirectTo("/sign-in?next=/checkout", locale);
  }

  const age = (await cookies()).get(AGE_COOKIE)?.value;
  if (age !== "ok") {
    return { error: t("age") };
  }

  let lines: unknown = [];
  try {
    lines = JSON.parse(String(formData.get("lines") ?? "[]"));
  } catch {
    lines = [];
  }

  const parsed = checkoutSchema.safeParse({
    phone: formData.get("phone"),
    storeId: formData.get("storeId"),
    note: String(formData.get("note") ?? ""),
    lines,
  });

  if (!parsed.success) {
    const errors = fieldErrors(parsed.error);
    return {
      error: errors.phone ? t("phoneError") : errors.storeId ? t("storeError") : t("empty"),
      fieldErrors: {
        phone: errors.phone ? [t("phoneError")] : undefined,
        storeId: errors.storeId ? [t("storeError")] : undefined,
      },
    };
  }

  const note = parsed.data.note?.trim() ? parsed.data.note.trim() : null;

  try {
    const orderId = await db.transaction(async (tx) => {
      const ids = parsed.data.lines.map((line) => line.variantId);
      const variants = await tx
        .select()
        .from(productVariant)
        .where(inArray(productVariant.id, ids))
        .for("update");
      const variantById = new Map(variants.map((variant) => [variant.id, variant]));
      const productIds = [...new Set(variants.map((variant) => variant.productId))];
      const products = productIds.length
        ? await tx.select().from(product).where(inArray(product.id, productIds))
        : [];
      const productById = new Map(products.map((item) => [item.id, item]));
      const chosenStore = await tx
        .select({ id: store.id })
        .from(store)
        .where(eq(store.id, parsed.data.storeId))
        .limit(1);

      if (chosenStore.length === 0) {
        throw new StockConflict();
      }

      const snapshots = parsed.data.lines.map((line) => {
        const variant = variantById.get(line.variantId);
        const item = variant ? productById.get(variant.productId) : undefined;
        if (!variant || !item || !variant.isActive || !item.isActive || variant.stock < line.quantity) {
          throw new StockConflict();
        }
        const unitPriceCents = resolvePrice(item.isOnOffer, variant.priceCents, variant.offerPriceCents).priceCents;
        return {
          variant,
          item,
          quantity: line.quantity,
          unitPriceCents,
          lineTotalCents: unitPriceCents * line.quantity,
        };
      });

      for (const snapshot of snapshots) {
        const updated = await tx
          .update(productVariant)
          .set({ stock: sql`${productVariant.stock} - ${snapshot.quantity}` })
          .where(
            and(
              eq(productVariant.id, snapshot.variant.id),
              gte(productVariant.stock, snapshot.quantity),
            ),
          )
          .returning({ id: productVariant.id });
        if (updated.length !== 1) {
          throw new StockConflict();
        }
      }

      const subtotalCents = snapshots.reduce((sum, snapshot) => sum + snapshot.lineTotalCents, 0);
      const [created] = await tx
        .insert(order)
        .values({
          userId: session.user.id,
          storeId: parsed.data.storeId,
          status: "placed",
          phone: parsed.data.phone.trim(),
          note,
          currency: "DOP",
          subtotalCents,
        })
        .returning({ id: order.id });

      if (!created) {
        throw new StockConflict();
      }

      await tx.insert(orderLine).values(
        snapshots.map((snapshot) => ({
          orderId: created.id,
          variantId: snapshot.variant.id,
          productName: snapshot.item.name,
          brand: snapshot.item.brand,
          sizeLabel: snapshot.variant.sizeLabel,
          unitPriceCents: snapshot.unitPriceCents,
          quantity: snapshot.quantity,
          lineTotalCents: snapshot.lineTotalCents,
        })),
      );

      return created.id;
    });

    redirectTo(`/orders/${orderId}?placed=1`, locale);
  } catch (error) {
    if (error instanceof StockConflict) {
      return { error: t("stockConflict") };
    }
    throw error;
  }
}

export async function saveProductAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdminSession();
  const t = await getTranslations("Admin");

  let variants: unknown = [];
  try {
    variants = JSON.parse(String(formData.get("variants") ?? "[]"));
  } catch {
    variants = [];
  }

  const offersOnly = formData.get("offersOnly") === "on";
  const parsed = productInputSchema.safeParse({
    id: formData.get("id") || undefined,
    slug: formData.get("slug"),
    categorySlug: offersOnly ? undefined : formData.get("categorySlug") || undefined,
    brand: formData.get("brand"),
    name: formData.get("name"),
    descriptionEs: formData.get("descriptionEs"),
    descriptionEn: formData.get("descriptionEn"),
    isActive: formData.get("isActive") === "on",
    isOnOffer: offersOnly || formData.get("isOnOffer") === "on",
    offersOnly,
    variants,
  });

  if (!parsed.success) {
    return { error: t("variantError") };
  }

  const priced: Array<
    (typeof parsed.data.variants)[number] & { priceCents: number; offerPriceCents: number | null }
  > = [];
  for (const variant of parsed.data.variants) {
    const priceCents = parseDopToCents(variant.price);
    if (priceCents === null || priceCents <= 0) {
      return { error: t("priceError") };
    }
    const offerRaw = variant.offerPrice?.trim() ?? "";
    let offerPriceCents: number | null = null;
    if (offerRaw) {
      const parsedOffer = parseDopToCents(offerRaw);
      if (parsedOffer === null || parsedOffer <= 0 || parsedOffer >= priceCents) {
        return { error: t("offerPriceError") };
      }
      offerPriceCents = parsedOffer;
    }
    priced.push({ ...variant, priceCents, offerPriceCents });
  }

  let categoryId: string | null = null;
  if (!parsed.data.offersOnly) {
    if (!parsed.data.categorySlug) {
      return { error: t("variantError") };
    }
    const [categoryRow] = await db
      .select()
      .from(category)
      .where(eq(category.slug, parsed.data.categorySlug))
      .limit(1);

    if (!categoryRow) {
      return { error: t("variantError") };
    }
    categoryId = categoryRow.id;
  }

  const locale = await getLocale();
  const productId = await db.transaction(async (tx) => {
    const slugOwner = await tx
      .select({ id: product.id })
      .from(product)
      .where(eq(product.slug, parsed.data.slug))
      .limit(1);

    if (slugOwner[0] && slugOwner[0].id !== parsed.data.id) {
      return null;
    }

    let id = parsed.data.id;
    if (id) {
      await tx
        .update(product)
        .set({
          slug: parsed.data.slug,
          categoryId,
          brand: parsed.data.brand,
          name: parsed.data.name,
          descriptionEs: parsed.data.descriptionEs,
          descriptionEn: parsed.data.descriptionEn,
          isActive: parsed.data.isActive,
          isOnOffer: parsed.data.isOnOffer,
          offersOnly: parsed.data.offersOnly,
        })
        .where(eq(product.id, id));
    } else {
      const [created] = await tx
        .insert(product)
        .values({
          slug: parsed.data.slug,
          categoryId,
          brand: parsed.data.brand,
          name: parsed.data.name,
          descriptionEs: parsed.data.descriptionEs,
          descriptionEn: parsed.data.descriptionEn,
          imageUrl: "/placeholders/generic.svg",
          isActive: parsed.data.isActive,
          isOnOffer: parsed.data.isOnOffer,
          offersOnly: parsed.data.offersOnly,
        })
        .returning({ id: product.id });
      id = created?.id;
    }

    if (!id) {
      return null;
    }

    const existing = await tx
      .select()
      .from(productVariant)
      .where(eq(productVariant.productId, id));
    const kept = new Set<string>();

    for (const variant of priced) {
      if (variant.id) {
        kept.add(variant.id);
        await tx
          .update(productVariant)
          .set({
            sizeLabel: variant.sizeLabel,
            priceCents: variant.priceCents,
            offerPriceCents: variant.offerPriceCents,
            stock: variant.stock,
            isActive: variant.isActive,
          })
          .where(and(eq(productVariant.id, variant.id), eq(productVariant.productId, id)));
      } else {
        await tx.insert(productVariant).values({
          productId: id,
          sizeLabel: variant.sizeLabel,
          priceCents: variant.priceCents,
          offerPriceCents: variant.offerPriceCents,
          stock: variant.stock,
          isActive: variant.isActive,
        });
      }
    }

    for (const current of existing) {
      if (kept.has(current.id)) {
        continue;
      }
      const used = await tx
        .select({ id: orderLine.id })
        .from(orderLine)
        .where(eq(orderLine.variantId, current.id))
        .limit(1);
      if (used.length > 0) {
        await tx
          .update(productVariant)
          .set({ isActive: false })
          .where(eq(productVariant.id, current.id));
      } else {
        await tx.delete(productVariant).where(eq(productVariant.id, current.id));
      }
    }

    return id;
  });

  if (!productId) {
    return { error: t("variantError") };
  }

  redirectTo(`/admin/products/${productId}`, locale);
}

const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export async function uploadProductImageAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdminSession();
  const t = await getTranslations("Admin");
  const productId = String(formData.get("productId") ?? "");
  const file = formData.get("image");

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return { error: t("missingBlob") };
  }

  if (!(file instanceof File) || !IMAGE_TYPES.has(file.type) || file.size > MAX_IMAGE_BYTES) {
    return { error: t("badImage") };
  }

  const [current] = await db.select().from(product).where(eq(product.id, productId)).limit(1);
  if (!current) {
    return { error: t("variantError") };
  }

  const extension = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const blob = await put(`products/${productId}/${crypto.randomUUID()}.${extension}`, file, {
    access: "public",
    token: process.env.BLOB_READ_WRITE_TOKEN,
  });

  await db.update(product).set({ imageUrl: blob.url }).where(eq(product.id, productId));

  if (current.imageUrl.includes("blob.vercel-storage.com")) {
    await del(current.imageUrl, { token: process.env.BLOB_READ_WRITE_TOKEN });
  }

  return { ok: t("uploaded") };
}

export async function updateOrderStatusAction(formData: FormData) {
  await requireAdminSession();
  const t = await getTranslations("Admin");
  const orderId = String(formData.get("orderId") ?? "");
  const parsedStatus = orderStatusSchema.safeParse(formData.get("status"));
  const locale = await getLocale();

  if (!parsedStatus.success) {
    redirectTo(`/admin/orders/${orderId}?error=transition`, locale);
  }

  const nextStatus = parsedStatus.data;
  await db.transaction(async (tx) => {
    const [current] = await tx.select().from(order).where(eq(order.id, orderId)).for("update");
    if (!current) {
      return;
    }

    const allowed =
      (current.status === "placed" &&
        (nextStatus === "ready_for_pickup" || nextStatus === "cancelled")) ||
      (current.status === "ready_for_pickup" &&
        (nextStatus === "picked_up" || nextStatus === "cancelled"));

    if (!allowed || current.status === nextStatus) {
      return;
    }

    if (nextStatus === "cancelled" && !current.stockRestored) {
      const lines = await tx.select().from(orderLine).where(eq(orderLine.orderId, orderId));
      for (const line of lines) {
        await tx
          .update(productVariant)
          .set({ stock: sql`${productVariant.stock} + ${line.quantity}` })
          .where(eq(productVariant.id, line.variantId));
      }
    }

    await tx
      .update(order)
      .set({
        status: nextStatus,
        stockRestored: nextStatus === "cancelled" ? true : current.stockRestored,
        updatedAt: new Date(),
      })
      .where(eq(order.id, orderId));
  });

  void t;
  redirectTo(`/admin/orders/${orderId}`, locale);
}
