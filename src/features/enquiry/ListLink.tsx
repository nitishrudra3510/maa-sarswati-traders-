"use client";

import Link from "next/link";
import { useList } from "./list";

/** Header link to the quote page, with the number of products in the list. */
export function ListLink({ className = "" }: { className?: string }) {
  const n = useList().length;
  return (
    <Link href="/quote" className={`inline-flex min-h-11 items-center gap-2 font-medium whitespace-nowrap no-underline hover:underline hover:underline-offset-8 ${className}`}>
      <span aria-hidden="true" className="max-sm:hidden">My list</span>
      <span aria-hidden="true" className="sm:hidden">List</span>
      <span aria-hidden="true" className="inline-flex min-w-7 items-center justify-center rounded-full bg-marigold px-2 py-0.5 text-[15px] font-bold text-dark">
        {n}
      </span>
      <span className="sr-only">My list: {n === 1 ? "1 product" : `${n} products`}</span>
    </Link>
  );
}
