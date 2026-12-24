"use client";

import type { ComponentProps, ReactNode } from "react";
import { waLink } from "./contact";
import { useContact } from "./ContactProvider";

type WaProps = Omit<ComponentProps<"a">, "href" | "target" | "rel"> & {
  /** Message that WhatsApp opens with. */
  text?: string;
  /** If no number is shown: draw a plain box (for photo tiles) instead of nothing. */
  plain?: boolean;
};

/** WhatsApp link. Draws nothing when the owner has hidden the number. */
export function WaLink({ text, plain, children, "aria-label": label, ...rest }: WaProps) {
  const href = waLink(useContact(), text);
  if (!href) return plain ? <div className={rest.className}>{children}</div> : null;
  return (
    <a {...rest} aria-label={label} href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

/** Call button with the number in the text. Draws nothing when the number is hidden. */
export function CallLink({ prefix = "", className, icon }: { prefix?: string; className?: string; icon?: ReactNode }) {
  const c = useContact();
  if (!c.phoneHref || !c.phoneDisplay) return null;
  return (
    <a href={c.phoneHref} className={className}>
      {icon}
      {prefix}
      {c.phoneDisplay}
    </a>
  );
}
