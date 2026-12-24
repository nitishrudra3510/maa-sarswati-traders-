"use client";

import { useEffect } from "react";

/**
 * Small parallax for elements with `data-parallax="<speed>"` inside the hero,
 * and the header switch from transparent to solid after scrolling.
 * Transform only; one rAF per scroll; off under prefers-reduced-motion.
 */
export function HeroMotion({ heroId, headerId }: { heroId: string; headerId: string }) {
  useEffect(() => {
    const hero = document.getElementById(heroId);
    const header = document.getElementById(headerId);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const layers = hero ? [...hero.querySelectorAll<HTMLElement>("[data-parallax]")] : [];
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      if (header) header.toggleAttribute("data-top", y < 24);
      if (reduced || !hero) return;
      const h = hero.offsetHeight;
      if (y > h) return;
      for (const el of layers) {
        el.style.transform = `translate3d(0, ${(y * Number(el.dataset.parallax)).toFixed(1)}px, 0)`;
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });

    // Start the wheat sway after load, when the browser is idle. Pause it while the hero is not on screen.
    const root = document.documentElement;
    let idle = 0;
    const start = () => {
      idle = window.setTimeout(() => root.classList.add("wf-live"), 1800);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    const io = hero
      ? new IntersectionObserver((entries) => hero.classList.toggle("wf-off", !entries[0]?.isIntersecting))
      : null;
    if (hero) io?.observe(hero);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("load", start);
      window.clearTimeout(idle);
      io?.disconnect();
      root.classList.remove("wf-live");
      if (frame) cancelAnimationFrame(frame);
    };
  }, [heroId, headerId]);
  return null;
}
