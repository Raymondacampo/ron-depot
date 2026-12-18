import { Link } from "@/lib/i18n/navigation";

export function SiteLogo() {
  return (
    <Link
      href="/"
      aria-label="Ron Depot Cash & Carry"
      className="mr-auto flex min-h-11 min-w-0 shrink items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
    >
      <img
        src="/brand/logo.jpg"
        alt=""
        width={798}
        height={231}
        className="h-10 w-auto max-w-[min(100%,11.5rem)] sm:h-14 sm:max-w-none"
      />
    </Link>
  );
}
