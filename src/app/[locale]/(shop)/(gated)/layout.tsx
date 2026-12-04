import { cookies } from "next/headers";
import { getLocale } from "next-intl/server";
import { Suspense } from "react";

import { AgeGate } from "@/components/shop/age-gate";
import { LoadingLabel } from "@/components/shop/loading-label";
import { AGE_COOKIE } from "@/lib/catalog";
import { redirectTo } from "@/lib/redirect";

async function AgeBoundary({ children }: { children: React.ReactNode }) {
  const value = (await cookies()).get(AGE_COOKIE)?.value;
  if (value === "under") {
    redirectTo("/age-restricted", await getLocale());
  }
  if (value !== "ok") {
    return <AgeGate />;
  }
  return children;
}

export default function GatedLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-6xl px-4 py-8">
          <LoadingLabel />
        </div>
      }
    >
      <AgeBoundary>{children}</AgeBoundary>
    </Suspense>
  );
}
