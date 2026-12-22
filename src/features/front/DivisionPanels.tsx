"use client";

import { useState } from "react";
import { NavLink } from "@/components/site/NavLink";
import { buttonClass } from "@/components/ui/Button";
import { canShow } from "@/config/menu";
import { cn } from "@/lib/cn";

export type Panel = {
  id: string;
  hi: string;
  en: string;
  text: string;
  chips: string[];
  href: string;
  bg: string;
  ink: string;
};

/**
 * Three division panels. Hover, focus or tap opens one; the open one takes more room.
 * No width animation (transform/opacity only): the body rises in. Without JS all are open.
 */
export function DivisionPanels({ panels }: { panels: Panel[] }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="flex flex-wrap items-stretch gap-3.5">
      {panels.map((p, i) => {
        const isOpen = open === i;
        return (
          <div
            key={p.id}
            data-closed={isOpen ? undefined : ""}
            onMouseEnter={() => setOpen(i)}
            className={cn(
              "flex min-w-[min(100%,210px)] basis-0 flex-col overflow-hidden rounded-card",
              isOpen ? "grow-[2.6]" : "grow",
              p.ink === "#ffffff" && "on-dark",
            )}
            style={{ background: p.bg, color: p.ink, containerType: "inline-size" }}
          >
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={`panel-${p.id}`}
              onClick={() => setOpen(i)}
              onFocus={() => setOpen(i)}
              className="px-[26px] pt-[26px] pb-3 text-left"
            >
              <span lang="hi" className="block font-hindi text-[min(76px,24cqi)] leading-[1.2] font-extrabold">
                {p.hi}
              </span>
              <span className="block text-[26px] leading-[1.15] font-bold">{p.en}</span>
            </button>
            <div id={`panel-${p.id}`} className="panel-body">
              <div className="animate-rise flex flex-col gap-4 px-[26px] pb-7">
                <p className="max-w-[34em] text-[19px]">{p.text}</p>
                <ul className="flex flex-wrap gap-2">
                  {p.chips.map((c) => (
                    <li key={c} className="rounded-[4px] bg-card px-3.5 py-[7px] text-[17px] font-semibold whitespace-nowrap text-ink">
                      {c}
                    </li>
                  ))}
                </ul>
                {canShow(p.href) && (
                  <div>
                    <NavLink href={p.href} className={buttonClass("white")}>
                      See products
                    </NavLink>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
