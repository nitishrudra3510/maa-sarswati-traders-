import Link from "next/link";
import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";

type SignTileProps = {
  hi: string;
  en: string;
  bg: string;
  ink: string;
  /**
   * CSS size for the Hindi word. Default scales with the tile width (cqi units) and
   * is smaller for long names, so the word never spills out of the board.
   */
  hiSize?: string;
  /** CSS aspect ratio, for example "16 / 8.4". */
  aspect?: string;
  href?: string;
  className?: string;
};

/**
 * A painted shop board: flat colour, an inner border line, a big Hindi name and the English name.
 * Lifts 4px on hover when it is a link.
 */
export function SignTile({ hi, en, bg, ink, hiSize, aspect = "8 / 7", href, className }: SignTileProps) {
  const size = hiSize ?? (hi.length > 6 ? "min(36px, 15cqi)" : "min(48px, 24cqi)");
  // grid + aspect-ratio: the tile keeps its shape, but grows taller instead of cutting text.
  const style = { background: bg, color: ink, aspectRatio: aspect, containerType: "inline-size" } satisfies CSSProperties;
  const inner = (
    <span
      className="flex flex-col items-center justify-center rounded-[3px] border-2 px-1.5 py-1 text-center"
      style={{ borderColor: ink }}
    >
      <span lang="hi" className="font-hindi leading-[1.45] font-extrabold" style={{ fontSize: size }}>
        {hi}
      </span>
      <span className="text-[15px] leading-tight font-semibold">{en}</span>
    </span>
  );
  const cls = cn("grid rounded-ctl p-[9px] no-underline", className);
  if (href) {
    return (
      <Link href={href} className={cn(cls, "lift")} style={style}>
        {inner}
      </Link>
    );
  }
  return (
    <div className={cls} style={style}>
      {inner}
    </div>
  );
}
