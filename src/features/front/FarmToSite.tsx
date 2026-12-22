"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { scenerySvg, truckBodySvg } from "./story-art";

export type Stop = { title: string; text: ReactNode };

// Truck x position (SVG units) and how far the wide drawing pans on narrow screens, per stop.
const TRUCK_X = [40, 330, 600, 950];
const PAN = [0, 0.3, 0.62, 1];
const WHEELS = [38, 76, 170];

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
}

/**
 * Farm to site story: 4 stops, the truck drives to the next stop every 3.8s and its wheels turn.
 * Pause button; choosing a stop pauses it. Under reduced motion it does not play by itself.
 * Transform and opacity only.
 */
export function FarmToSite({ stops }: { stops: Stop[] }) {
  const reduced = useReducedMotion();
  const [stop, setStop] = useState(0);
  const [userPlay, setUserPlay] = useState<boolean | null>(null);
  const playing = userPlay ?? !reduced;

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setStop((s) => (s + 1) % stops.length), 3800);
    return () => clearInterval(t);
  }, [playing, stops.length]);

  return (
    <>
      <div className="px-page pt-[clamp(36px,5vw,76px)] pb-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id="work-h" className="text-big-h2">See how we work, from field to site</h2>
          <Button variant="outline" onClick={() => setUserPlay(!playing)} aria-pressed={!playing}>
            {playing ? "Pause" : "Play"}
          </Button>
        </div>
      </div>

      <div className="overflow-hidden [container-type:inline-size]">
        <svg
          viewBox="0 0 1200 330"
          role="img"
          aria-label="A truck carries grain from the field, past the weighing point and the godown, to a shop and a building site"
          className="block w-full min-w-[900px] transition-transform duration-[1200ms] ease-[cubic-bezier(.5,0,.2,1)]"
          style={{ transform: `translateX(calc(min(0px, 100cqw - 900px) * ${PAN[stop]}))` }}
        >
          <g dangerouslySetInnerHTML={{ __html: scenerySvg }} />
          <g
            className="transition-transform duration-[1600ms] ease-[cubic-bezier(.45,0,.2,1)]"
            style={{ transform: `translateX(${TRUCK_X[stop]}px)` }}
          >
            <g dangerouslySetInnerHTML={{ __html: truckBodySvg }} />
            {WHEELS.map((cx) => (
              <g key={cx} className="spin" style={{ animationPlayState: playing ? "running" : "paused" }}>
                <circle cx={cx} cy="288" r="19" fill="#232b3b" />
                <circle cx={cx} cy="288" r="9" fill="#cfd5e0" />
                <path d={`M${cx - 8} 288h16M${cx} 280v16`} stroke="#39445a" strokeWidth="3" />
              </g>
            ))}
          </g>
        </svg>
      </div>

      <div className="px-page bg-card py-6">
        <div className="grid grid-cols-2 gap-x-6 gap-y-4 min-[700px]:grid-cols-4">
          {stops.map((s, i) => (
            <button
              key={s.title}
              type="button"
              aria-pressed={stop === i}
              onClick={() => {
                setStop(i);
                setUserPlay(false);
              }}
              className="flex flex-col text-left"
            >
              <span aria-hidden="true" className="relative block h-1.5 w-full overflow-hidden bg-line">
                <span
                  className={cn(
                    "absolute inset-0 origin-left bg-red transition-transform duration-500",
                    stop === i ? "scale-x-100" : "scale-x-0",
                  )}
                />
              </span>
              <span className="pt-3.5 text-[22px] leading-tight font-bold">{s.title}</span>
              <span className="js-hide-narrow block">{s.text}</span>
            </button>
          ))}
        </div>
        <div aria-live="polite" className="pt-3 min-[900px]:hidden">
          <p className="js-only text-[19px]">{stops[stop]?.text}</p>
        </div>
      </div>
    </>
  );
}
