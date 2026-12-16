import { OfferPager } from "@/components/shop/offer-pager";
import { PageFrame } from "@/components/shop/page-frame";
import { ProductCard } from "@/components/shop/product-card";
import { OFFERS_SLUG } from "@/lib/catalog";
import { advertisedOffer, resolvePrice } from "@/lib/money";
import { listOfferProducts } from "@/server/catalog";

type OfferProduct = Awaited<ReturnType<typeof listOfferProducts>>[number];

export function OffersBand({
  title,
  loadMore,
  cta,
  products,
}: {
  title: string;
  loadMore: string;
  cta: string;
  products: OfferProduct[];
}) {
  if (products.length === 0) {
    return null;
  }

  const items = products.map((item) => {
    const advertised = advertisedOffer(item.isOnOffer, item.variants);
    return {
      id: item.id,
      card: (
        <ProductCard
          slug={item.slug}
          name={item.name}
          brand={item.brand}
          imageUrl={item.imageUrl}
          offer={
            advertised
              ? {
                  variantId: advertised.variant.id,
                  sizeLabel: advertised.variant.sizeLabel,
                  priceCents: advertised.sellingCents,
                  compareAtCents: advertised.compareAtCents,
                }
              : null
          }
          variants={item.variants.map((variant) => ({
            priceCents: resolvePrice(item.isOnOffer, variant.priceCents, variant.offerPriceCents).priceCents,
            stock: variant.stock,
          }))}
        />
      ),
    };
  });

  return (
    <PageFrame className="relative pt-14 pb-10 md:pt-24 md:pb-16">
      <section className="grid gap-6">
        <h2 className="flex justify-center">
          <span className="grid w-full max-w-xl place-items-center md:max-w-2xl">
            <img
              src="/brand/layer-red-paint-stroke.png"
              alt=""
              className="col-start-1 row-start-1 w-full translate-x-4 md:translate-x-8"
            />
            <span className="relative z-10 col-start-1 row-start-1 px-[14%] text-center font-anton text-5xl font-normal uppercase leading-none tracking-wide text-white md:text-7xl">
              {title}
            </span>
          </span>
        </h2>
        <OfferPager
          items={items}
          loadMoreLabel={loadMore}
          offersHref={`/catalog/${OFFERS_SLUG}`}
          offersLabel={cta}
        />
      </section>
    </PageFrame>
  );
}
