import type { ReactNode } from "react";
import { cn } from "cn";

export function PageFrame({
  children,
  width = "shop",
  canvas = false,
  className,
}: {
  children: ReactNode;
  width?: "shop" | "form";
  canvas?: boolean;
  className?: string;
}) {
  const frame = (
    <div
      className={cn(
        "mx-auto w-full px-4",
        width === "form" ? "max-w-md py-10" : "grid max-w-6xl gap-6 py-8",
        className,
      )}
    >
      {children}
    </div>
  );

  if (!canvas) {
    return frame;
  }

  return <div className="flex-1 bg-white text-foreground">{frame}</div>;
}
