"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { cn } from "@/lib/cn";
import {
  countOptions,
  GROUPS,
  hrefFor,
  matches,
  type FacetRow,
  type Group,
  type ProductFilters as Filters,
  type Universe,
} from "@/features/products/filters";

const TITLES: Record<Group, string> = { division: "Division", type: "Type", unit: "Sold in" };

type Props = { filters: Filters; rows: FacetRow[]; universe: Universe; total: number };

/**
 * Filter panel. On a desktop it sits on the left and applies each tick at once.
 * On a phone a "Filters" button opens a bottom sheet; ticks wait there until "Show X products".
 * Counts are worked out here from `rows`, so they follow the ticks in the sheet before the page reloads.
 */
export function ProductFiltersPanel({ filters, rows, universe, total }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [draft, setDraft] = useState<Filters>(filters);
  const [sheetOpen, setSheetOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // A new URL (back button, chip, Clear all) replaces the draft.
  const [seen, setSeen] = useState(filters);
  if (seen !== filters) {
    setSeen(filters);
    setDraft(filters);
  }

  const go = (next: Filters) => startTransition(() => router.push(hrefFor(next)));

  const toggle = (base: Filters, g: Group, value: string): Filters => {
    const has = base[g].includes(value);
    return { ...base, [g]: has ? base[g].filter((v) => v !== value) : [...base[g], value] };
  };

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (sheetOpen && !d.open) {
      d.showModal();
      document.documentElement.style.overflow = "hidden";
    } else if (!sheetOpen && d.open) d.close();
    if (!sheetOpen) document.documentElement.style.overflow = "";
  }, [sheetOpen]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = () => mq.matches && setSheetOpen(false);
    mq.addEventListener("change", onChange);
    return () => {
      mq.removeEventListener("change", onChange);
      document.documentElement.style.overflow = "";
    };
  }, []);

  const closeSheet = () => {
    setSheetOpen(false);
    buttonRef.current?.focus();
  };

  const draftTotal = rows.filter((r) => matches(r, draft)).length;
  const activeCount = GROUPS.reduce((n, g) => n + filters[g].length, 0);

  const groups = (state: Filters, onToggle: (g: Group, v: string) => void, idPrefix: string) => (
    <div className="space-y-6">
      {GROUPS.map((g) => {
        const counts = countOptions(rows, state, g);
        return (
          <fieldset key={g}>
            <legend className="font-display text-[20px] font-semibold">{TITLES[g]}</legend>
            <ul className="mt-1">
              {universe[g].map((o) => {
                const checked = state[g].includes(o.value);
                const n = counts.get(o.value) ?? 0;
                const id = `${idPrefix}-${g}-${o.value.replace(/\W+/g, "_")}`;
                return (
                  <li key={o.value}>
                    <label
                      htmlFor={id}
                      className={cn("flex min-h-11 items-center gap-3 py-1.5", n === 0 && !checked ? "cursor-not-allowed text-[#5d6a63]" : "cursor-pointer")}
                    >
                      <input
                        id={id}
                        type="checkbox"
                        name={g}
                        value={o.value}
                        checked={checked}
                        disabled={n === 0 && !checked}
                        onChange={() => onToggle(g, o.value)}
                        className="size-[22px] flex-none accent-forest"
                      />
                      <span className="flex-1">{o.label}</span>
                      <span className="text-[15px] text-[#4a5750] tabular-nums" aria-label={`${n} products`}>
                        ({n})
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </fieldset>
        );
      })}
    </div>
  );

  return (
    <>
      {/* Phone: button */}
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={sheetOpen}
        onClick={() => setSheetOpen(true)}
        className="btn btn-marigold min-h-12 px-5 lg:hidden"
      >
        Filters{activeCount > 0 && ` (${activeCount})`}
      </button>

      {/* Desktop: left column */}
      <div className="hidden lg:block">
        <h2 className="font-display text-[24px] font-semibold">Filters</h2>
        <div className="mt-4">{groups(
            draft,
            (g, v) => {
              const next = toggle(draft, g, v);
              setDraft(next);
              go(next);
            },
            "d",
          )}</div>
        <p role="status" aria-live="polite" className="mt-4 text-[15px] text-[#4a5750]">
          {pending ? "Updating…" : ""}
        </p>
      </div>

      {/* Phone: bottom sheet */}
      <dialog
        ref={dialogRef}
        aria-label="Filters"
        onCancel={(e) => {
          e.preventDefault();
          closeSheet();
        }}
        onClose={() => setSheetOpen(false)}
        className="fixed inset-x-0 top-auto bottom-0 m-0 max-h-[88dvh] w-full max-w-none overflow-hidden rounded-t-[22px] bg-cream p-0 text-dark backdrop:bg-black/50 lg:hidden"
      >
        <div className="flex max-h-[88dvh] flex-col">
          <div className="flex flex-none items-center justify-between gap-3 border-b border-line px-5 py-3">
            <h2 className="font-display text-[24px] font-semibold">Filters</h2>
            <button type="button" onClick={closeSheet} className="min-h-11 rounded-full px-4 font-semibold underline underline-offset-4">
              Close
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5">
            {groups(draft, (g, v) => setDraft((d) => toggle(d, g, v)), "m")}
          </div>
          <div className="flex flex-none gap-3 border-t border-line bg-cream px-5 py-3 pb-[max(12px,env(safe-area-inset-bottom))]">
            <button
              type="button"
              onClick={() => setDraft({ ...draft, division: [], type: [], unit: [] })}
              className="min-h-12 flex-none rounded-full px-4 font-semibold underline underline-offset-4"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => {
                setSheetOpen(false);
                go(draft);
              }}
              className="btn btn-marigold flex-1"
            >
              Show {draftTotal} {draftTotal === 1 ? "product" : "products"}
            </button>
          </div>
        </div>
      </dialog>
      <span className="sr-only">{total} products match the current filters</span>
    </>
  );
}

/** Sort menu. Changes the URL at once. */
export function SortSelect({ filters }: { filters: Filters }) {
  const router = useRouter();
  return (
    <div className="flex items-center gap-2">
      <label htmlFor="sort" className="text-[16px] font-semibold">
        Sort
      </label>
      <select
        id="sort"
        value={filters.sort}
        onChange={(e) => router.push(hrefFor({ ...filters, sort: e.target.value === "name" ? "name" : "popular" }))}
        className="min-h-12 rounded-[12px] border border-field-line bg-white px-3 text-[17px]"
      >
        <option value="popular">Popular first</option>
        <option value="name">Name A to Z</option>
      </select>
    </div>
  );
}
