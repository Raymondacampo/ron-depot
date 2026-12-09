ALTER TABLE "product" ALTER COLUMN "category_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "product" ADD COLUMN "is_on_offer" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "product" ADD COLUMN "offers_only" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "product_variant" ADD COLUMN "offer_price_cents" integer;