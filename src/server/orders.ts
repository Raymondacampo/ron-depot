import "server-only";

import { and, desc, eq, ne } from "drizzle-orm";

import { db } from "@/lib/db/client";
import { order, orderLine, product, productVariant } from "@/lib/db/schema";

export async function listOrdersForUser(userId: string) {
  return db.query.order.findMany({
    where: eq(order.userId, userId),
    orderBy: [desc(order.createdAt)],
    with: { store: true, lines: true },
  });
}

export async function getOrderForUser(orderId: string, userId: string, isAdmin: boolean) {
  const row = await db.query.order.findFirst({
    where: eq(order.id, orderId),
    with: { store: true, lines: true, user: true },
  });

  if (!row) {
    return null;
  }

  if (!isAdmin && row.userId !== userId) {
    return null;
  }

  return row;
}

export async function listBuyAgain(userId: string) {
  const rows = await db
    .selectDistinct({
      id: product.id,
      slug: product.slug,
      name: product.name,
      brand: product.brand,
      imageUrl: product.imageUrl,
    })
    .from(orderLine)
    .innerJoin(order, eq(orderLine.orderId, order.id))
    .innerJoin(productVariant, eq(orderLine.variantId, productVariant.id))
    .innerJoin(product, eq(productVariant.productId, product.id))
    .where(
      and(eq(order.userId, userId), ne(order.status, "cancelled"), eq(product.isActive, true)),
    );

  return rows;
}

export async function listAllOrders() {
  return db.query.order.findMany({
    orderBy: [desc(order.createdAt)],
    with: { store: true, user: true, lines: true },
  });
}
