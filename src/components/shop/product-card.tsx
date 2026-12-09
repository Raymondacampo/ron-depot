import { getTranslations } from "next-intl/server";

import { displayLabelClass } from "@/components/shop/shop-styles";
import { Link } from "@/lib/i18n/navigation";
import { formatDop } from "@/lib/money";
import { cn } from "cn";

type CardVariant = {
  priceCents: number;
  stock: number;
};

type OfferHighlight = {
  variantId: string;
  sizeLabel: string;
  priceCents: number;
  compareAtCents: number;
};

export async function ProductCard({
  slug,
  name,
  brand,
  imageUrl,
  variants,
  offer = null,
}: {
  slug: string;
  name: string;
  brand: string;
  imageUrl: string;
  variants: CardVariant[];
  offer?: OfferHighlight | null;
}) {
  const t = await getTranslations("Catalog");
  const productT = await getTranslations("Product");
  const prices = variants.map((variant) => variant.priceCents);
  const lowest = prices.length ? Math.min(...prices) : 0;
  const from = variants.length > 1;
  const anyUnavailable = variants.some((variant) => variant.stock <= 0);
  const href = offer ? `/products/${slug}?size=${offer.variantId}` : `/products/${slug}`;

  return (
    <article className="h-full">
      <Link
        href={href}
        className="group flex h-full flex-col rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span className="relative block overflow-hidden bg-white shadow-[0_10px_24px_rgba(1,6,44,0)] transition-shadow duration-200 ease-out group-focus-visible:shadow-[0_10px_24px_rgba(1,6,44,0.18)] motion-reduce:transition-none motion-reduce:shadow-none motion-reduce:group-hover:shadow-none motion-reduce:group-focus-visible:shadow-none">
          <img
            src={imageUrl}
            alt={`${name} ${brand}`}
            className="aspect-[2/3] w-full bg-white object-contain transition-transform duration-200 ease-out group-hover:scale-[1.05] group-focus-visible:scale-[1.05] motion-reduce:transition-none motion-reduce:group-hover:scale-100 motion-reduce:group-focus-visible:scale-100 xl:aspect-[4/5]"
          />
          {offer ? (
            <span className="pointer-events-none absolute top-3 left-3 z-10 rounded-md bg-brand px-2 py-1 font-anton text-sm font-normal uppercase leading-none tracking-wider text-white">
              {productT("offer")}
            </span>
          ) : null}
        </span>
        <div className="flex flex-1 flex-col px-1 pt-3 pb-4">
          <h2 className={cn(displayLabelClass, "mt-0.5 origin-top-left line-clamp-2 text-xl transition-transform duration-200 ease-out group-hover:scale-[1.05] group-focus-visible:scale-[1.05] motion-reduce:transition-none motion-reduce:group-hover:scale-100 motion-reduce:group-focus-visible:scale-100")}>
            {name}
          </h2>
          <div className="mt-auto origin-bottom-left pt-3 transition-transform duration-200 ease-out motion-reduce:transition-none">
            {offer ? (
              <p className="flex flex-col font-semibold tabular-nums text-foreground">
                <span className="sr-only">{productT("wasPrice", { price: formatDop(offer.compareAtCents) })}</span>
                <span aria-hidden="true" className="text-sm font-normal leading-snug text-muted-foreground line-through">
                  {formatDop(offer.compareAtCents)}
                </span>
                <span className="leading-snug text-brand">{formatDop(offer.priceCents)}</span>
              </p>
            ) : prices.length > 0 ? (
              <p className="font-semibold tabular-nums text-foreground">
                {from ? t("fromPrice", { price: formatDop(lowest) }) : formatDop(lowest)}
              </p>
            ) : null}
            <p className="mt-1 line-clamp-2 min-h-10 text-sm text-muted-foreground">
              {offer ? offer.sizeLabel : anyUnavailable ? t("unavailable") : null}
            </p>
          </div>
        </div>
      </Link>
    </article>
  );
}
