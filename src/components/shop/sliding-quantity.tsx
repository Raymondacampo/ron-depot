"use client";

import { useEffect, useRef, useState } from "react";

export function SlidingQuantity({ value }: { value: number }) {
  const previous = useRef(value);
  const [outgoing, setOutgoing] = useState<number | null>(null);

  useEffect(() => {
    if (previous.current === value) {
      return;
    }
    const leaving = previous.current;
    previous.current = value;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    setOutgoing(leaving);
    const timeout = window.setTimeout(() => setOutgoing(null), 200);
    return () => window.clearTimeout(timeout);
  }, [value]);

  return (
    <span className="relative inline-flex h-6 min-w-11 items-center justify-center overflow-hidden px-1">
      <span key={value} className="qty-enter tabular-nums">
        {value}
      </span>
      {outgoing !== null ? (
        <span aria-hidden="true" className="qty-exit absolute inset-0 flex items-center justify-center tabular-nums">
          {outgoing}
        </span>
      ) : null}
    </span>
  );
}
