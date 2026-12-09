const amountFormat = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatDop(cents: number) {
  return `RD$${amountFormat.format(cents / 100)}`;
}

export function resolvePrice(
  isOnOffer: boolean,
  priceCents: number,
  offerPriceCents: number | null,
) {
  if (
    isOnOffer &&
    offerPriceCents != null &&
    offerPriceCents > 0 &&
    offerPriceCents < priceCents
  ) {
    return { priceCents: offerPriceCents, compareAtCents: priceCents };
  }

  return { priceCents, compareAtCents: null as number | null };
}

export function advertisedOffer<T extends { priceCents: number; offerPriceCents: number | null }>(
  isOnOffer: boolean,
  variants: T[],
) {
  const ranked = variants
    .map((variant) => {
      const price = resolvePrice(isOnOffer, variant.priceCents, variant.offerPriceCents);
      if (price.compareAtCents == null) {
        return null;
      }
      return { variant, sellingCents: price.priceCents, compareAtCents: price.compareAtCents };
    })
    .filter((item): item is { variant: T; sellingCents: number; compareAtCents: number } => item != null)
    .sort((left, right) => left.sellingCents - right.sellingCents);

  return ranked[0] ?? null;
}

export function parseDopToCents(input: string) {
  const normalized = input.trim().replace(/RD\$/gi, "").replace(/,/g, "").trim();
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) {
    return null;
  }

  const [whole, fraction = ""] = normalized.split(".");
  return Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
}
