"use client";

import { usePathname } from "next/navigation";
import { bottomBar, canShow } from "@/config/menu";
import { useContact } from "@/features/settings/ContactProvider";
import { cn } from "@/lib/cn";
import { Icon } from "./icons";
import { NavLink } from "./NavLink";

/**
 * Bottom bar under 700px. A spacer of the same height sits before it in the page,
 * so the bar never covers the end of the content.
 */
export function BottomBar() {
  const pathname = usePathname();
  const contact = useContact();
  const items = bottomBar
    .map((i) => (i.label === "Call" ? { ...i, href: contact.phoneHref ?? "" } : i))
    .filter((i) => i.href !== "" && canShow(i.href));
  if (items.length === 0) return null;
  return (
    <>
      {/* 64px bar + 1px top border */}
      <div aria-hidden="true" className="on-dark h-[calc(65px+env(safe-area-inset-bottom))] bg-forest min-[700px]:hidden" />
      <nav
        aria-label="Quick links"
        className="on-dark fixed inset-x-0 bottom-0 z-30 border-t border-forest-2 bg-forest pb-[env(safe-area-inset-bottom)] text-white min-[700px]:hidden"
      >
        <ul className="flex">
          {items.map((i) => {
            const current = i.href === pathname;
            return (
              <li key={i.label} className="flex-1">
                <NavLink
                  href={i.href}
                  current={current}
                  className={cn(
                    "flex h-16 flex-col items-center justify-center gap-0.5 text-[14px] font-semibold no-underline",
                    current && "text-marigold",
                  )}
                >
                  <Icon name={i.icon} />
                  {i.label}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
