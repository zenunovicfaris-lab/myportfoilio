"use client";

import { useEffect } from "react";

/**
 * Brings every [data-light] row from 40% to full strength continuously as it scrolls
 * up from 85% to 60% of the screen height, so the rows brighten with the scroll
 * rather than switching on. Opacity is written inline once per frame; without script,
 * or under reduced motion, nothing is dimmed.
 */
export default function ScrollLight() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const els = [...document.querySelectorAll<HTMLElement>("[data-light]")];
    if (!els.length) return;

    const FLOOR = 0.4;
    let raf = 0;
    const paint = () => {
      raf = 0;
      const vh = window.innerHeight;
      const start = vh * 0.85;
      const end = vh * 0.6;
      for (const el of els) {
        const top = el.getBoundingClientRect().top;
        const p = Math.min(1, Math.max(0, (start - top) / (start - end)));
        el.style.opacity = String(FLOOR + (1 - FLOOR) * p);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      els.forEach((el) => (el.style.opacity = ""));
    };
  }, []);

  return null;
}
