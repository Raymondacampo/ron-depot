"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

import { LoadingScreen } from "@/components/shop/loading-screen";

function subscribe() {
  return () => {};
}

function subscribeReducedMotion(onStoreChange: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", onStoreChange);
  return () => media.removeEventListener("change", onStoreChange);
}

function getReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function BootLoader() {
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const reduced = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => false);
  const [fadeDone, setFadeDone] = useState(false);

  useEffect(() => {
    document.documentElement.classList.remove("boot-loading");
  }, []);

  useEffect(() => {
    if (!mounted || reduced) {
      return;
    }
    const timer = window.setTimeout(() => setFadeDone(true), 200);
    return () => window.clearTimeout(timer);
  }, [mounted, reduced]);

  if (!mounted || (!reduced && !fadeDone)) {
    return <LoadingScreen fading={mounted && !reduced} boot />;
  }

  return null;
}
