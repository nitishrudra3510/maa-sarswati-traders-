"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Small phone menu for the design previews only: a <details> panel, so it also opens without JS.
 * Closes on Escape (focus back to the button), on a link click and on a click outside.
 * The real site keeps the tested modal dialog menu.
 */
export function PreviewMenu({
  summary,
  summaryClass,
  panelClass,
  className,
  children,
}: {
  summary: ReactNode;
  summaryClass: string;
  panelClass: string;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    const close = () => d.removeAttribute("open");
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && d.open) {
        close();
        d.querySelector("summary")?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      if (d.open && !d.contains(e.target as Node)) close();
    };
    const onClick = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest("a")) close();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    d.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
      d.removeEventListener("click", onClick);
    };
  }, []);
  return (
    <details ref={ref} className={className}>
      <summary className={summaryClass}>{summary}</summary>
      <div className={panelClass}>{children}</div>
    </details>
  );
}
