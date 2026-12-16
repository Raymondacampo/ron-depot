"use client";

import { useState, type ReactNode } from "react";

import { Link } from "@/lib/i18n/navigation";

const PAGE_SIZE = 8;

const quietPillClass =
  "inline-flex h-11 items-center rounded-full border border-border bg-card px-5 font-medium text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

const loadMoreClass = `${quietPillClass} cursor-pointer`;

const offersLinkClass = quietPillClass;

export function OfferPager({
  items,
  loadMoreLabel,
  offersHref,
  offersLabel,
}: {
  items: { id: string; card: ReactNode }[];
  loadMoreLabel: string;
  offersHref: string;
  offersLabel: string;
}) {
  const [visible, setVisible] = useState(PAGE_SIZE);
  const shown = items.slice(0, visible);

  return (
    <>
      <ul className="grid grid-cols-2 items-stretch gap-4 lg:grid-cols-3 xl:grid-cols-4">
        {shown.map((item) => (
          <li key={item.id} className="h-full">
            {item.card}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-3">
        {visible < items.length ? (
          <button type="button" className={loadMoreClass} onClick={() => setVisible((count) => count + PAGE_SIZE)}>
            {loadMoreLabel}
          </button>
        ) : null}
        <Link href={offersHref} className={offersLinkClass}>
          {offersLabel}
        </Link>
      </div>
    </>
  );
}
