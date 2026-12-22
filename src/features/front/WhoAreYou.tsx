"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export type Role = { title: string; sub: string; heading: string; points: string[]; actions: ReactNode };

/** "Tell us who you are": business, home, farmer, partner. Without JS all four answers show. */
export function WhoAreYou({ roles }: { roles: Role[] }) {
  const [active, setActive] = useState(0);
  return (
    <div className="flex flex-wrap items-start gap-x-14 gap-y-9">
      <div role="group" aria-label="Who you are" className="flex flex-[1_1_320px] flex-col gap-3">
        {roles.map((r, i) => (
          <button
            key={r.title}
            type="button"
            aria-pressed={active === i}
            onClick={() => setActive(i)}
            className={cn(
              "lift rounded-card border-2 px-5 py-[18px] text-left",
              active === i ? "border-navy bg-navy text-white" : "border-line bg-card text-ink hover:border-navy",
            )}
          >
            <span className="block text-[21px] font-bold">{r.title}</span>
            <span>{r.sub}</span>
          </button>
        ))}
      </div>
      <div className="flex flex-[1_1_320px] flex-col gap-10 self-stretch rounded-card border border-line bg-card p-[clamp(22px,3vw,40px)]">
        {roles.map((r, i) => (
          <div key={r.title} data-closed={active === i ? undefined : ""} className="panel-body">
              <div className="animate-rise flex flex-col gap-[18px]">
                <h3 className="text-[28px]">
                  <span className="sr-only">{r.title}: </span>
                  {r.heading}
                </h3>
                <ul className="flex flex-col gap-3.5 text-[19px]">
                  {r.points.map((p) => (
                    <li key={p} className="flex gap-2.5">
                      <span aria-hidden="true" className="font-bold text-green">
                        ✓
                      </span>
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
                <div className="flex flex-wrap gap-4">{r.actions}</div>
              </div>
          </div>
        ))}
      </div>
    </div>
  );
}
