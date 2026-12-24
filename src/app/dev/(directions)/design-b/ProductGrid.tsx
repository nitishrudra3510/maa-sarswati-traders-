"use client";

import { useState, type CSSProperties } from "react";
import { divisions, products, type DivisionId } from "@/config/catalogue";
import { company } from "@/config/company";

const short: Record<DivisionId, string> = { agri: "Grain and pulses", fert: "Fertilizers", build: "Construction" };

/** Division tabs over a ruled product grid. Without JS the tabs are hidden and all products show. */
export function ProductGrid() {
  const [tab, setTab] = useState<DivisionId | "all">("all");
  const list = tab === "all" ? products : products.filter((p) => p.division === tab);
  const tabs: Array<{ id: DivisionId | "all"; label: string }> = [
    { id: "all", label: "All" },
    ...divisions.map((d) => ({ id: d.id, label: short[d.id] })),
  ];
  return (
    <>
      <div role="group" aria-label="Show products from" className="js-only grid grid-cols-2 pt-0.5 pl-0.5 sm:inline-flex">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={tab === t.id}
            onClick={() => setTab(t.id)}
            className="-mt-0.5 -ml-0.5 min-h-12 border-2 border-[var(--n)] bg-white px-5 font-semibold transition-colors aria-pressed:bg-[var(--n)] aria-pressed:text-white"
          >
            {t.label}
          </button>
        ))}
      </div>
      <ul key={tab} className="mt-8 grid grid-cols-2 border-t border-l border-[var(--rule)] md:grid-cols-3 lg:grid-cols-4">
        {list.map((p, i) => {
          const n = products.indexOf(p) + 1;
          return (
            <li key={p.slug} className="db-cell-in border-r border-b border-[var(--rule)] bg-white" style={{ "--d": `${Math.min(i, 10) * 0.03}s` } as CSSProperties}>
              <a
                href={`${company.whatsappHref}?text=${encodeURIComponent(`Hello, please send me today's rate for ${p.nameEn}.`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="db-cell flex h-full min-h-[168px] flex-col justify-between gap-4 p-[clamp(16px,2vw,24px)] no-underline hover:bg-[#f6f8fb]"
              >
                <span className="label flex justify-between text-[var(--muted)]">
                  <span>{String(n).padStart(2, "0")}</span>
                  <span className="hidden sm:inline">{short[p.division]}</span>
                </span>
                <span>
                  <span lang="hi" className="block text-[clamp(26px,2.6vw,34px)] leading-[1.3] font-bold">
                    {p.nameHi}
                  </span>
                  <span className="block font-semibold">{p.nameEn}</span>
                </span>
                <span className="text-[15px] font-semibold text-[var(--ot)]">
                  Ask rate <span className="arr">→</span>
                </span>
              </a>
            </li>
          );
        })}
        <li className="db-dark border-r border-b border-[var(--rule)] bg-[var(--n)] text-white">
          <a
            href={`${company.whatsappHref}?text=${encodeURIComponent("Hello, here is my list of what I need:")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="db-cell flex h-full min-h-[168px] flex-col justify-between gap-4 p-[clamp(16px,2vw,24px)] no-underline"
          >
            <span className="label text-[#aab6c8]">Not listed?</span>
            <span className="text-[19px] leading-snug font-bold">Send us your full list on WhatsApp</span>
            <span className="text-[15px] font-semibold text-[var(--o)]">
              Send list <span className="arr">→</span>
            </span>
          </a>
        </li>
      </ul>
    </>
  );
}
