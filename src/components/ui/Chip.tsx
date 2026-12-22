"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Tone = "plain" | "navy" | "green" | "gold" | "red";

const tones: Record<Tone, string> = {
  plain: "bg-card text-ink border-line",
  navy: "bg-navy text-white border-navy",
  green: "bg-success-bg text-success border-success-bg",
  gold: "bg-gold text-ink border-gold",
  red: "bg-error-bg text-error border-error-bg",
};

type ChipProps = {
  children: ReactNode;
  tone?: Tone;
  /** Shows an x button. The label is used in its accessible name. */
  onRemove?: () => void;
  removeLabel?: string;
  className?: string;
};

export function Chip({ children, tone = "plain", onRemove, removeLabel, className }: ChipProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-[4px] border px-2.5 py-1 text-[15px] font-semibold whitespace-nowrap",
        tones[tone],
        className,
      )}
    >
      {children}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={removeLabel ?? `Remove ${typeof children === "string" ? children : "filter"}`}
          className="press -my-2 -mr-2 inline-flex size-11 items-center justify-center rounded-[4px] text-lg leading-none hover:bg-black/10"
        >
          <span aria-hidden="true">×</span>
        </button>
      )}
    </span>
  );
}
