"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

/** Scroll-snap row with previous / next buttons (buttons show from 1024px; phones swipe). */
export function ProductCarousel({ children, label }: { children: ReactNode; label: string }) {
  const track = useRef<HTMLUListElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setAtStart(el.scrollLeft < 4);
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    update();
    const el = track.current;
    if (!el) return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [update]);

  const go = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector("li");
    const step = card ? card.getBoundingClientRect().width + 20 : el.clientWidth * 0.8;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * step, behavior: reduce ? "auto" : "smooth" });
  };

  const arrow =
    "hidden size-12 items-center justify-center rounded-full border-2 border-forest text-[22px] text-forest transition-[transform,background-color] duration-200 hover:bg-forest hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-forest lg:flex";

  return (
    <div>
      <div className="px-page mb-5 flex justify-end gap-3">
        <button type="button" className={arrow} onClick={() => go(-1)} disabled={atStart} aria-label="Previous products">
          <span aria-hidden="true">←</span>
        </button>
        <button type="button" className={arrow} onClick={() => go(1)} disabled={atEnd} aria-label="Next products">
          <span aria-hidden="true">→</span>
        </button>
      </div>
      <ul
        ref={track}
        onScroll={update}
        aria-label={label}
        tabIndex={0}
        className="pc-track px-page flex snap-x snap-mandatory gap-5 overflow-x-auto overscroll-x-contain pb-4"
      >
        {children}
      </ul>
    </div>
  );
}
