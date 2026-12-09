import { z } from "zod";

import { CATEGORIES } from "@/lib/catalog";

const categorySlugs = CATEGORIES.map((category) => category.slug) as [
  (typeof CATEGORIES)[number]["slug"],
  ...(typeof CATEGORIES)[number]["slug"][],
];

export const signUpSchema = z.object({
  name: z.string().trim().min(1).max(80),
  email: z.email(),
  password: z.string().min(8).max(128),
});

export const signInSchema = z.object({
  email: z.email(),
  password: z.string().min(1).max(128),
  next: z.string().optional(),
});

export const forgotPasswordSchema = z.object({
  email: z.email(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1),
  password: z.string().min(8).max(128),
});

export const ageChoiceSchema = z.object({
  choice: z.enum(["ok", "under"]),
  next: z.string().optional(),
});

export const phoneSchema = z
  .string()
  .trim()
  .min(1)
  .max(40)
  .refine((value) => {
    const digits = value.replace(/\D/g, "");
    return digits.length >= 7 && digits.length <= 20;
  });

export const cartLineSchema = z.object({
  variantId: z.uuid(),
  quantity: z.number().int().min(1).max(99),
});

export const checkoutSchema = z.object({
  phone: phoneSchema,
  storeId: z.uuid(),
  note: z.string().trim().max(400).optional(),
  lines: z.array(cartLineSchema).min(1).max(40),
});

export const variantInputSchema = z.object({
  id: z.uuid().optional(),
  sizeLabel: z.string().trim().min(1).max(40),
  price: z.string().trim().min(1).max(20),
  offerPrice: z.string().trim().max(20).optional(),
  stock: z.number().int().min(0).max(100000),
  isActive: z.boolean(),
});

export const productInputSchema = z
  .object({
    id: z.uuid().optional(),
    slug: z
      .string()
      .trim()
      .min(2)
      .max(80)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    categorySlug: z.enum(categorySlugs).optional(),
    brand: z.string().trim().min(1).max(80),
    name: z.string().trim().min(1).max(120),
    descriptionEs: z.string().trim().min(1).max(800),
    descriptionEn: z.string().trim().min(1).max(800),
    isActive: z.boolean(),
    isOnOffer: z.boolean(),
    offersOnly: z.boolean(),
    variants: z.array(variantInputSchema).min(1).max(8),
  })
  .refine((data) => data.offersOnly || Boolean(data.categorySlug), {
    path: ["categorySlug"],
  });

export const orderStatusSchema = z.enum([
  "placed",
  "ready_for_pickup",
  "picked_up",
  "cancelled",
]);

export type ProductInput = z.infer<typeof productInputSchema>;
export type CheckoutInput = z.infer<typeof checkoutSchema>;
