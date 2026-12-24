"use client";

import { useRouter } from "next/navigation";
import { draftActions } from "@/features/enquiry/draft";
import { listActions } from "@/features/enquiry/list";

export type AskAgainItem = { slug: string; name: string; nameHi: string; units: string[]; quantity: number; unit: string };

/**
 * Puts the products of an old enquiry into the quote list and opens the quote form.
 * It starts a new request (new request id), so it never changes the old enquiry.
 */
export function AskAgain({ items }: { items: AskAgainItem[] }) {
  const router = useRouter();
  const go = () => {
    listActions.clear();
    for (const i of items) {
      listActions.add({ slug: i.slug, name: i.name, nameHi: i.nameHi, units: i.units });
      const unit = i.units.includes(i.unit) ? i.unit : i.units[0] ?? i.unit;
      listActions.update(i.slug, { quantity: i.quantity, unit });
    }
    draftActions.set({ step: 0, requestId: "" });
    router.push("/quote");
  };
  return (
    <button type="button" onClick={go} className="btn btn-marigold">
      Ask again
    </button>
  );
}
