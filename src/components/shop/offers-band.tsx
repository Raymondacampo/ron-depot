import { OFFERS_ART, OFFERS_SLUG } from "@/lib/catalog";
import { Link } from "@/lib/i18n/navigation";

export function OffersBand({
  title,
  tagline,
  cta,
}: {
  title: string;
  tagline: string;
  cta: string;
}) {
  return (
    <section className="relative min-h-[200px] w-full overflow-hidden md:min-h-[240px]">
      <picture className="absolute inset-0 block size-full">
        <source media="(min-width: 768px)" srcSet={OFFERS_ART.desktop} />
        <img src={OFFERS_ART.mobile} alt="" className="size-full object-cover object-center" />
      </picture>
      <div className="pointer-events-none absolute inset-0 bg-black/30" aria-hidden="true" />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/80 from-10% via-black/50 via-40% to-black/40"
        aria-hidden="true"
      />
      <div className="relative flex min-h-[200px] items-center md:min-h-[240px]">
        <div className="mx-auto w-full max-w-6xl px-4 py-6">
          <h2 className="font-anton text-4xl font-normal uppercase leading-none tracking-wide text-white md:text-6xl">
            {title}
          </h2>
          <p className="mt-2 -ml-4 inline-block max-w-[calc(100%+1rem)] bg-brand py-1 pl-4 pr-2.5 font-anton text-xl font-normal leading-none tracking-wide text-white md:ml-0 md:max-w-full md:px-3 md:py-1.5 md:text-3xl">
            {tagline}
          </p>
          <div>
            <Link
              href={`/catalog/${OFFERS_SLUG}`}
              className="mt-4 inline-flex h-11 items-center rounded-full bg-card px-5 font-medium text-card-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {cta}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
