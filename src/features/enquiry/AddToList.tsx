"use client";

import { listActions, useList } from "./list";

type P = { slug: string; name_en: string; name_hi: string; units: string[] };

/** Toggle button: add the product to the quote list, or take it out again. */
export function AddToList({ product: p, className = "" }: { product: P; className?: string }) {
  const inList = useList().some((i) => i.slug === p.slug);
  return (
    <button
      type="button"
      aria-pressed={inList}
      aria-label={inList ? `${p.name_en} is in your list. Remove it` : `Add ${p.name_en} to your list`}
      onClick={() => (inList ? listActions.remove(p.slug) : listActions.add({ slug: p.slug, name: p.name_en, nameHi: p.name_hi, units: p.units }))}
      className={`btn btn-ghost-dark ${className}`}
    >
      {inList ? "✓ In your list" : "Add to list +"}
    </button>
  );
}
