import { Phone } from "lucide-react";
import { cn } from "cn";

export function StorePhone({
  phone,
  display,
  className,
}: {
  phone: string;
  display: string;
  className?: string;
}) {
  return (
    <a
      href={`tel:${phone}`}
      className={cn(
        "inline-flex min-h-11 shrink-0 items-center gap-1.5 text-base font-bold text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        className,
      )}
    >
      <Phone aria-hidden="true" className="size-4" />
      {display}
    </a>
  );
}
