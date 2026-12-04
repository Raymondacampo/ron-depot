import { getTranslations } from "next-intl/server";

import { Link } from "@/lib/i18n/navigation";
import { formatDop } from "@/lib/money";

type CardVariant = {
  priceCents: number;
  stock: number;
};

export async function ProductCard({
  slug,
  name,
  brand,
  imageUrl,
  variants,
}: {
  slug: string;
  name: string;
  brand: string;
  imageUrl: string;
  variants: CardVariant[];
}) {
  const t = await getTranslations("Catalog");
  const prices = variants.map((variant) => variant.priceCents);
  const lowest = prices.length ? Math.min(...prices) : 0;
  const from = variants.length > 1;
  const anyUnavailable = variants.some((variant) => variant.stock <= 0);

  return (
    <article className="h-full">
      <Link
        href={`/products/${slug}`}
        className="group flex h-full flex-col rounded-lg transition-shadow duration-200 hover:shadow-md focus-visible:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
      >
        <span className="block overflow-hidden bg-white">
          <img
            src={imageUrl}
            alt={`${name} ${brand}`}
            className="aspect-[3/4] w-full bg-white object-contain transition-transform duration-200 group-hover:scale-[1.04] group-focus-visible:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100 motion-reduce:group-focus-visible:scale-100"
          />
        </span>
        <div className="flex flex-1 flex-col px-1 pt-3 pb-4">
          <p className="text-sm text-muted-foreground">{brand}</p>
          <h2 className="mt-0.5 line-clamp-2 font-anton text-xl font-normal uppercase leading-tight tracking-wide">
            {name}
          </h2>
          <div className="mt-auto pt-3">
            {prices.length > 0 ? (
              <p className="font-semibold tabular-nums text-foreground">
                {from ? t("fromPrice", { price: formatDop(lowest) }) : formatDop(lowest)}
              </p>
            ) : null}
            <p className="mt-1 line-clamp-2 min-h-10 text-sm text-muted-foreground">
              {anyUnavailable ? t("unavailable") : null}
            </p>
          </div>
        </div>
      </Link>
    </article>
  );
}
