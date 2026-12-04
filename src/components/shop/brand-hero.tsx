"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, type FocusEvent, type PointerEvent } from "react";

// Export sizes. Replace the files in public/brand/slides/; these paths stay the same.
// Phone (under 768px), 4:5: 1080×1350. Desktop (768px and up), about 2.4:1: 2400×1000.
const SLIDES = [
  {
    mobile: "/brand/slides/offers-mobile.jpg",
    desktop: "/brand/slides/offers-desktop.jpg",
    caption: "offers",
  },
  {
    mobile: "/brand/slides/news-mobile.jpg",
    desktop: "/brand/slides/news-desktop.jpg",
    caption: "news",
  },
  {
    mobile: "/brand/slides/business-mobile.jpg",
    desktop: "/brand/slides/business-desktop.jpg",
    caption: "business",
  },
] as const;

const INTERVAL_MS = 5000;
const SWIPE_PX = 48;

export function HeroSlider() {
  const t = useTranslations("Home");
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const startX = useRef<number | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduceMotion(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (paused || reduceMotion) return;
    const timer = window.setTimeout(() => {
      setIndex((current) => (current + 1) % SLIDES.length);
    }, INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [paused, reduceMotion, index]);

  function step(delta: number) {
    setIndex((current) => (current + delta + SLIDES.length) % SLIDES.length);
  }

  function releasePause(event: FocusEvent<HTMLElement>) {
    const next = event.relatedTarget;
    if (!(next instanceof Node) || !event.currentTarget.contains(next)) {
      setPaused(false);
    }
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    startX.current = event.clientX;
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    if (startX.current === null) return;
    const delta = event.clientX - startX.current;
    startX.current = null;
    if (Math.abs(delta) < SWIPE_PX) return;
    step(delta < 0 ? 1 : -1);
  }

  return (
    <section
      aria-roledescription="carousel"
      aria-label={t("slidesLabel")}
      className="relative bg-[#01062c] text-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={releasePause}
    >
      <div
        className="relative aspect-[4/5] w-full overflow-hidden md:aspect-auto md:h-[70svh]"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          startX.current = null;
        }}
      >
        {SLIDES.map((slide, slideIndex) => {
          const active = slideIndex === index;
          return (
            <div
              key={slide.caption}
              aria-hidden={active ? undefined : true}
              className={`absolute inset-0 transition-opacity duration-700 ease-out motion-reduce:transition-none ${active ? "opacity-100" : "pointer-events-none opacity-0"}`}
            >
              <picture className="absolute inset-0 block size-full">
                <source media="(min-width: 768px)" srcSet={slide.desktop} />
                <img
                  src={slide.mobile}
                  alt=""
                  className={`block size-full object-cover ${active && !reduceMotion ? "origin-center animate-[hero-zoom_5s_linear_forwards] motion-reduce:animate-none" : ""}`}
                />
              </picture>
            </div>
          );
        })}
      </div>
      <div className="absolute inset-x-0 bottom-4 z-10 flex items-center justify-center gap-2">
        {SLIDES.map((slide, slideIndex) => {
          const active = slideIndex === index;
          return (
            <button
              key={slide.caption}
              type="button"
              className={`size-3 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${active ? "bg-white" : "bg-white/45"}`}
              aria-label={t(slide.caption)}
              aria-current={active ? "true" : undefined}
              onClick={() => setIndex(slideIndex)}
            />
          );
        })}
      </div>
    </section>
  );
}
