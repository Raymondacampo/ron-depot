import Image from "next/image";

import { CategoryIcon } from "@/components/shop/category-icon";
import { displayLabelClass } from "@/components/shop/shop-styles";
import { getCategoryImageUrl, isCategorySlug, OFFERS_SLUG, type ShelfSlug } from "@/lib/catalog";
import { Link } from "@/lib/i18n/navigation";
import { cn } from "cn";

const cardClassName =
  "group relative flex aspect-[4/5] flex-col overflow-hidden rounded-2xl border border-transparent bg-white text-lg font-semibold leading-tight text-foreground shadow-md transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none motion-reduce:hover:translate-y-0 md:aspect-auto md:border-border md:shadow-none md:hover:shadow-lg";

export function CategoryTile({ slug, label }: { slug: ShelfSlug; label: string }) {
  const imageUrl = getCategoryImageUrl(slug);
  const imageClassName =
    slug === OFFERS_SLUG
      ? "object-cover transition-transform duration-200 group-hover:scale-[1.04] group-focus-visible:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100 motion-reduce:group-focus-visible:scale-100"
      : "object-contain transition-transform duration-200 group-hover:scale-[1.04] group-focus-visible:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100 motion-reduce:group-focus-visible:scale-100";

  if (imageUrl) {
    return (
      <Link href={`/catalog/${slug}`} className={cardClassName}>
        <span className="relative aspect-[4/5] w-full md:aspect-square">
          <Image
            src={imageUrl}
            alt=""
            fill
            sizes="(min-width: 768px) 25vw, 50vw"
            className={imageClassName}
          />
        </span>
        <span className="hidden h-2 shrink-0 md:block" aria-hidden="true" />
        <span className={cn(displayLabelClass, "absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-white via-white/100 to-transparent px-3 pt-14 pb-2 text-center text-2xl tracking-wider md:pb-3 md:text-3xl")}>
          {label}
        </span>
      </Link>
    );
  }

  return (
    <Link
      href={`/catalog/${slug}`}
      className={`${cardClassName} items-center justify-center gap-4 px-3 py-5 text-center uppercase md:aspect-square`}
    >
      {isCategorySlug(slug) ? (
        <span className="flex size-16 items-center justify-center rounded-full bg-secondary">
          <CategoryIcon slug={slug} className="size-8 text-primary lg:size-10" />
        </span>
      ) : null}
      <span className={displayLabelClass}>{label}</span>
    </Link>
  );
}
