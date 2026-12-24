import type { ReactNode } from "react";
import { isDev } from "@/lib/env";

/**
 * Wraps text that is not confirmed yet ([SQUARE BRACKETS] in the design, unconfirmed numbers).
 * In development it shows with a dashed red outline so it is easy to spot.
 * On a deployed build it renders nothing, until the owner confirms it (settings.is_public, step 12).
 */
export function Unconfirmed({ children, as: Tag = "span" }: { children: ReactNode; as?: "span" | "div" | "p" }) {
  if (!isDev) return null;
  return (
    <Tag data-unconfirmed className="outline-2 outline-offset-2 outline-red outline-dashed">
      {children}
    </Tag>
  );
}

export const showUnconfirmed = isDev;
