"use client";

import { useEffect, useState } from "react";

import { LoadingScreen } from "@/components/shop/loading-screen";

export function BootLoader() {
  const [phase, setPhase] = useState<"visible" | "fading" | "hidden">("visible");

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.documentElement.classList.remove("boot-loading");
    setPhase(reduced ? "hidden" : "fading");
  }, []);

  useEffect(() => {
    if (phase !== "fading") {
      return;
    }
    const timer = window.setTimeout(() => setPhase("hidden"), 200);
    return () => window.clearTimeout(timer);
  }, [phase]);

  if (phase === "hidden") {
    return null;
  }

  return <LoadingScreen fading={phase === "fading"} boot />;
}
