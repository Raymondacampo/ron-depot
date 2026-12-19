import { access, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { hashPassword } from "better-auth/crypto";
import { and, eq, notInArray } from "drizzle-orm";

import { CATEGORIES, STORES } from "@/lib/catalog";
import { db } from "@/lib/db/client";
import { account, category, product, productVariant, store, user } from "@/lib/db/schema";
import { seedProducts } from "@/server/seed-data";

const colors: Record<string, string> = {
  ron: "#042085",
  whisky: "#6B3A1F",
  vodka: "#31556E",
  gin: "#1F6B4A",
  tequila: "#8A5A12",
  vino: "#6E2436",
  champan: "#8A6A22",
  cerveza: "#B26A14",
  cocteles: "#0E6B66",
  otros: "#3E4451",
};

function placeholderSvg(title: string, color: string) {
  const safe = title.replace(/[<>&"]/g, "");
  const fontSize = safe.length > 22 ? 16 : 22;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 520" role="img">
  <rect width="400" height="520" fill="#F6F7F9"/>
  <rect x="24" y="24" width="352" height="472" rx="16" fill="#FFFFFF" stroke="#E2E5EA"/>
  <rect x="168" y="56" width="64" height="34" rx="6" fill="${color}"/>
  <path d="M158 96h84l16 46v230c0 28-26 48-58 48s-58-20-58-48V142z" fill="${color}"/>
  <text x="200" y="470" text-anchor="middle" font-family="sans-serif" font-size="${fontSize}" fill="#12141A">${safe}</text>
</svg>`;
}

async function productImageUrl(slug: string) {
  const photoPath = path.join(process.cwd(), "public/products", `${slug}.jpg`);
  try {
    await access(photoPath);
    return `/products/${slug}.jpg`;
  } catch {
    return `/placeholders/${slug}.svg`;
  }
}

async function writePlaceholders() {
  const directory = path.join(process.cwd(), "public/placeholders");
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, "generic.svg"), placeholderSvg("Ron Depot", "#042085"));
  for (const item of seedProducts) {
    await writeFile(
      path.join(directory, `${item.slug}.svg`),
      placeholderSvg(item.name, colors[item.category ?? ""] ?? "#b20e38"),
    );
  }
}

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    console.info("[rondepot] admin seed skipped; ADMIN_EMAIL and ADMIN_PASSWORD are empty");
    return;
  }

  const hashed = await hashPassword(password);
  const [existing] = await db.select().from(user).where(eq(user.email, email)).limit(1);
  if (!existing) {
    const id = crypto.randomUUID();
    await db.insert(user).values({
      id,
      name: "Admin",
      email,
      emailVerified: true,
      role: "admin",
    });
    await db.insert(account).values({
      id: crypto.randomUUID(),
      accountId: id,
      providerId: "credential",
      userId: id,
      password: hashed,
    });
  } else {
    await db
      .update(account)
      .set({ password: hashed })
      .where(and(eq(account.userId, existing.id), eq(account.providerId, "credential")));
  }

  await db
    .update(user)
    .set({ role: "admin", emailVerified: true, name: "Admin" })
    .where(eq(user.email, email));
  console.info(`[rondepot] admin ready for ${email}`);
}

async function main() {
  await writePlaceholders();

  for (const item of STORES) {
    await db
      .insert(store)
      .values(item)
      .onConflictDoUpdate({
        target: store.slug,
        set: {
          name: item.name,
          address: item.address,
          city: item.city,
          hours: item.hours,
        },
      });
  }

  for (const item of CATEGORIES) {
    await db
      .insert(category)
      .values({ slug: item.slug, sortOrder: item.sortOrder })
      .onConflictDoUpdate({
        target: category.slug,
        set: { sortOrder: item.sortOrder },
      });
  }

  const categories = await db.select().from(category);
  const categoryBySlug = new Map(categories.map((row) => [row.slug, row.id]));

  const seedEpoch = Date.UTC(2024, 0, 1);

  for (const [index, item] of seedProducts.entries()) {
    const offersOnly = item.offersOnly ?? false;
    const categoryId = offersOnly ? null : categoryBySlug.get(item.category ?? "");
    if (!offersOnly && !categoryId) {
      console.info(`[rondepot] skipped ${item.slug}; category ${item.category} is not in the catalog`);
      continue;
    }

    const createdAt = new Date(seedEpoch + index * 60_000);

    const [existing] = await db
      .select()
      .from(product)
      .where(eq(product.slug, item.slug))
      .limit(1);

    const onOffer = item.isOnOffer ?? false;
    const imageUrl = await productImageUrl(item.slug);
    const productId =
      existing?.id ??
      (
        await db
          .insert(product)
          .values({
            slug: item.slug,
            categoryId,
            brand: item.brand,
            name: item.name,
            descriptionEs: item.descriptionEs,
            descriptionEn: item.descriptionEn,
            imageUrl,
            isActive: true,
            isOnOffer: onOffer,
            offersOnly,
            createdAt,
          })
          .returning({ id: product.id })
      )[0]?.id;

    if (!productId) {
      throw new Error(`Could not save ${item.slug}`);
    }

    if (existing) {
      await db
        .update(product)
        .set({
          categoryId,
          brand: item.brand,
          name: item.name,
          descriptionEs: item.descriptionEs,
          descriptionEn: item.descriptionEn,
          imageUrl,
          isActive: true,
          isOnOffer: onOffer,
          offersOnly,
          createdAt,
        })
        .where(eq(product.id, existing.id));
    }

    const existingVariants = await db
      .select()
      .from(productVariant)
      .where(eq(productVariant.productId, productId));
    const variantBySize = new Map(existingVariants.map((variant) => [variant.sizeLabel, variant]));
    const seedSizes = new Set(item.variants.map((variant) => variant.sizeLabel));

    for (const variant of item.variants) {
      const current = variantBySize.get(variant.sizeLabel);
      if (current) {
        await db
          .update(productVariant)
          .set({
            priceCents: variant.priceCents,
            offerPriceCents: variant.offerPriceCents ?? null,
            stock: variant.stock,
            isActive: true,
          })
          .where(eq(productVariant.id, current.id));
      } else {
        await db.insert(productVariant).values({
          productId,
          sizeLabel: variant.sizeLabel,
          priceCents: variant.priceCents,
          offerPriceCents: variant.offerPriceCents ?? null,
          stock: variant.stock,
          isActive: true,
        });
      }
    }

    for (const variant of existingVariants) {
      if (!seedSizes.has(variant.sizeLabel) && variant.isActive) {
        await db.update(productVariant).set({ isActive: false }).where(eq(productVariant.id, variant.id));
      }
    }
  }

  const seedSlugs = seedProducts.map((item) => item.slug);
  const staleProducts = await db
    .select({ id: product.id })
    .from(product)
    .where(notInArray(product.slug, seedSlugs));

  for (const stale of staleProducts) {
    await db.update(product).set({ isActive: false, isOnOffer: false }).where(eq(product.id, stale.id));
    await db.update(productVariant).set({ isActive: false }).where(eq(productVariant.productId, stale.id));
  }

  await seedAdmin();
  console.info(`[rondepot] seeded ${seedProducts.length} products`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
