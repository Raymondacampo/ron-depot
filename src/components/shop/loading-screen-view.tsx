import { cn } from "cn";

export function LoadingScreenView({
  label,
  fading = false,
  boot = false,
}: {
  label: string;
  fading?: boolean;
  boot?: boolean;
}) {
  return (
    <div
      data-loading-screen=""
      data-boot-loader={boot ? "" : undefined}
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={cn(
        "fixed inset-0 z-[60] flex flex-col items-center justify-center gap-6 bg-stage",
        fading && "loading-screen-fade",
      )}
    >
      <img
        src="/brand/logo.jpg"
        alt=""
        width={798}
        height={231}
        className="h-20 w-auto sm:h-24"
      />
      <span className="loading-wheel" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </div>
  );
}
