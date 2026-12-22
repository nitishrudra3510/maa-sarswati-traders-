import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type ShutterBoardProps = {
  children: ReactNode;
  className?: string;
  /** Accessible name for the group of tiles. */
  label?: string;
};

/**
 * A grid of sign tiles. Each tile has a slatted shop shutter that rolls up once on load.
 * Pure CSS: runs without JS, and is off under prefers-reduced-motion (the shutter is then already up).
 * Wrap each tile in an element; the shutter is drawn on that element.
 */
export function ShutterBoard({ children, className, label }: ShutterBoardProps) {
  return (
    <div role={label ? "group" : undefined} aria-label={label} className={cn("shutter grid grid-cols-6 gap-2.5", className)}>
      {children}
    </div>
  );
}
