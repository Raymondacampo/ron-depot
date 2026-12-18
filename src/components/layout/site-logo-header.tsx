import { SiteLogo } from "@/components/layout/site-logo";

export function SiteLogoHeader() {
  return (
    <header data-site-header className="relative top-0 z-40 border-b border-white/10 bg-stage text-white">
      <div className="mx-auto flex w-full max-w-6xl flex-nowrap items-center gap-x-2 px-4 py-2.5 sm:gap-x-3">
        <SiteLogo />
      </div>
    </header>
  );
}
