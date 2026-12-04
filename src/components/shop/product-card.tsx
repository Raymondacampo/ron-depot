import { getTranslations } from "next-intl/server";

import { Badge } from "@/components/ui/badge";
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
    <article className="overflow-hidden rounded-lg border border-border bg-card">
      <Link href={`/products/${slug}`} className="block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
        <img
          src={imageUrl}
          alt={`${name} ${brand}`}
          className="aspect-[3/4] w-full bg-muted object-contain"
        />
        <div className="space-y-2 p-4">
          <p className="text-sm text-muted-foreground">{brand}</p>
          <h2 className="text-lg font-semibold leading-snug">{name}</h2>
          {prices.length > 0 ? (
            <p className="font-medium">{from ? t("fromPrice", { price: formatDop(lowest) }) : formatDop(lowest)}</p>
          ) : null}
          {anyUnavailable ? <Badge variant="outline">{t("unavailable")}</Badge> : null}
        </div>
      </Link>
    </article>
  );
}
