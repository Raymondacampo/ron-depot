import { getLocale, getTranslations } from "next-intl/server";

export async function StoreMap({
  name,
  latitude,
  longitude,
}: {
  name: string;
  latitude: number;
  longitude: number;
}) {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("Maps")]);
  const query = `${latitude},${longitude}`;
  const embedSrc = `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=16&hl=${locale}&output=embed`;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

  return (
    <div className="relative aspect-video">
      <div className="absolute inset-0 overflow-hidden rounded-md border border-border">
        <iframe
          title={t("openName", { name })}
          src={embedSrc}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="pointer-events-none h-full w-full border-0"
          aria-hidden
          tabIndex={-1}
        />
      </div>
      <a
        href={mapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t("openName", { name })}
        className="absolute inset-0 flex items-end rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span className="m-2 rounded bg-card/95 px-2 py-1 text-xs font-medium text-foreground">
          {t("openLabel")}
        </span>
      </a>
    </div>
  );
}
