import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type TableProps = {
  /** Read by screen readers; also names the scroll box. */
  caption: string;
  showCaption?: boolean;
  /** The table scrolls inside its own box when the screen is narrower. */
  minWidth?: number;
  children: ReactNode;
  className?: string;
};

export function Table({ caption, showCaption = false, minWidth = 560, children, className }: TableProps) {
  return (
    // tabIndex lets keyboard users scroll the box (WCAG scrollable region).
    <div role="region" aria-label={caption} tabIndex={0} className={cn("overflow-x-auto rounded-card", className)}>
      <table
        style={{ minWidth }}
        className={cn(
          "w-full border-separate border-spacing-0 overflow-clip rounded-card border border-line bg-card text-left",
          "[&_td]:border-b [&_td]:border-line [&_td]:px-3.5 [&_td]:py-3 [&_td]:align-top",
          "[&_th]:border-b [&_th]:border-line [&_th]:px-3.5 [&_th]:py-3 [&_th]:align-top",
          "[&_thead_th]:bg-sand [&_thead_th]:text-[15px]",
          "[&_tbody_tr:last-child>*]:border-b-0",
        )}
      >
        <caption className={showCaption ? "pb-2 text-left font-semibold" : "sr-only"}>{caption}</caption>
        {children}
      </table>
    </div>
  );
}
