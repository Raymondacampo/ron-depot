import Image from "next/image";

import { CategoryIcon } from "@/components/shop/category-icon";
import { getCategoryImageUrl, type CategorySlug } from "@/lib/catalog";
import { Link } from "@/lib/i18n/navigation";

const cardClassName =
  "group relative flex aspect-[4/5] flex-col overflow-hidden rounded-2xl border border-transparent bg-white text-lg font-semibold leading-tight text-foreground shadow-md transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none motion-reduce:hover:translate-y-0 md:aspect-auto md:border-border md:shadow-none md:hover:shadow-lg";

export function CategoryTile({ slug, label }: { slug: CategorySlug; label: string }) {
  const imageUrl = getCategoryImageUrl(slug);

  if (imageUrl) {
    return (
      <Link href={`/catalog/${slug}`} className={cardClassName}>
        <span className="relative aspect-[4/5] w-full md:aspect-square">
          <Image
            src={imageUrl}
            alt=""
            fill
            sizes="(min-width: 768px) 25vw, 50vw"
            className="object-contain transition-transform duration-200 group-hover:scale-[1.04] group-focus-visible:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100 motion-reduce:group-focus-visible:scale-100"
          />
        </span>
        <span className="hidden h-2 shrink-0 md:block" aria-hidden="true" />
        <span className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-white via-white/100 to-transparent px-3 pb-2 md:pb-3 pt-14 text-center font-anton text-2xl md:text-3xl tracking-wider uppercase">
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
      <span className="flex size-16 items-center justify-center rounded-full bg-secondary">
        <CategoryIcon slug={slug} className="size-8 text-primary lg:size-10" />
      </span>
      <span className="font-anton font-normal">{label}</span>
    </Link>
  );
}
