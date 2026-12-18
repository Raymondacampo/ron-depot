import "server-only";

import { and, asc, eq, inArray } from "drizzle-orm";

import { db } from "@/lib/db/client";
import { category, product, productVariant, store } from "@/lib/db/schema";

export async function getCategoryWithProducts(slug: string) {
  return db.query.category.findFirst({
    where: eq(category.slug, slug),
    with: {
      products: {
        where: and(eq(product.isActive, true), eq(product.offersOnly, false)),
        orderBy: [asc(product.name)],
        with: {
          variants: {
            where: eq(productVariant.isActive, true),
            orderBy: [asc(productVariant.priceCents)],
          },
        },
      },
    },
  });
}

export async function listOfferProducts() {
  return db.query.product.findMany({
    where: and(eq(product.isActive, true), eq(product.isOnOffer, true)),
    orderBy: [asc(product.name)],
    with: {
      variants: {
        where: eq(productVariant.isActive, true),
        orderBy: [asc(productVariant.priceCents)],
      },
    },
  });
}

export async function getProductBySlug(slug: string) {
  return db.query.product.findFirst({
    where: and(eq(product.slug, slug), eq(product.isActive, true)),
    with: {
      category: true,
      variants: {
        where: eq(productVariant.isActive, true),
        orderBy: [asc(productVariant.priceCents)],
      },
    },
  });
}

export async function listStores() {
  return db.select().from(store).orderBy(asc(store.address));
}

export async function listAdminProducts() {
  return db.query.product.findMany({
    orderBy: [asc(product.name)],
    with: { category: true, variants: true },
  });
}

export async function getAdminProduct(id: string) {
  return db.query.product.findFirst({
    where: eq(product.id, id),
    with: {
      category: true,
      variants: { orderBy: [asc(productVariant.priceCents)] },
    },
  });
}

export async function listSearchableProducts() {
  return db.query.product.findMany({
    where: eq(product.isActive, true),
    with: {
      category: true,
      variants: {
        where: eq(productVariant.isActive, true),
        orderBy: [asc(productVariant.priceCents)],
      },
    },
  });
}

export async function getCartVariants(variantIds: string[]) {
  if (variantIds.length === 0) {
    return [];
  }

  return db.query.productVariant.findMany({
    where: inArray(productVariant.id, variantIds),
    with: {
      product: {
        with: { category: true },
      },
    },
  });
}
