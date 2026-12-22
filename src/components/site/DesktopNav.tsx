"use client";

import { usePathname } from "next/navigation";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { mainMenus, topLinks, visibleLinks, visibleMenus, type MenuGroup } from "@/config/menu";
import { cn } from "@/lib/cn";
import { NavLink } from "./NavLink";

const barItem = "inline-flex min-h-12 items-center gap-1 font-semibold no-underline";

function TileGroup({ g }: { g: MenuGroup }) {
  return (
    <div>
      {g.href ? (
        <NavLink href={g.href} className="mb-2 block py-1.5 text-[19px] font-bold no-underline">
          {g.title}
        </NavLink>
      ) : (
        <p className="mb-2 py-1.5 text-[19px] font-bold">{g.title}</p>
      )}
      <ul className="grid grid-cols-2 gap-2">
        {g.links.map((l) => (
          <li key={l.label}>
            <NavLink
              href={l.href}
              className="lift flex min-h-[74px] flex-col items-center justify-center rounded-ctl p-1.5 text-center no-underline"
              style={{ background: l.tile?.bg, color: l.tile?.ink }}
            >
              <span lang="hi" className="font-hindi text-[22px] leading-[1.45] font-extrabold">
                {l.hi}
              </span>
              <span className="text-[14px] leading-tight font-semibold">{l.label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ListGroup({ g }: { g: MenuGroup }) {
  return (
    <div className="flex flex-col">
      {g.href ? (
        <NavLink href={g.href} className="py-1.5 text-[19px] font-bold no-underline">
          {g.title}
        </NavLink>
      ) : (
        <p className="py-1.5 text-[19px] font-bold">{g.title}</p>
      )}
      {g.links.map((l) => (
        <NavLink key={l.label} href={l.href} className="py-[7px] no-underline hover:underline">
          {l.label}
          {l.hi && (
            <span lang="hi" className="ml-1.5">
              {l.hi}
            </span>
          )}
        </NavLink>
      ))}
    </div>
  );
}

/**
 * Desktop menu row (900px and up). Menus open on click, close on Escape (focus goes back to
 * the button), on a click outside, and on a page change.
 */
export function DesktopNav() {
  const menus = visibleMenus(mainMenus);
  const links = visibleLinks(topLinks);
  const [open, setOpen] = useState<number | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const buttons = useRef<Array<HTMLButtonElement | null>>([]);
  const pathname = usePathname();
  const id = useId();

  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(null);
  }

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        buttons.current[open]?.focus();
        setOpen(null);
      }
    };
    const onDown = (e: PointerEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  useLayoutEffect(() => () => setOpen(null), []);

  if (menus.length === 0 && links.length === 0) return null;

  return (
    <nav ref={navRef} aria-label="Main" className="relative hidden min-[900px]:block">
      <ul className="px-page flex flex-wrap gap-x-7 border-y border-line bg-card">
        {menus.map((m, i) => (
          <li key={m.label}>
            <button
              ref={(el) => {
                buttons.current[i] = el;
              }}
              type="button"
              aria-expanded={open === i}
              aria-controls={`${id}-p${i}`}
              onClick={() => setOpen(open === i ? null : i)}
              className={cn(barItem, open === i && "underline decoration-2 underline-offset-8")}
            >
              {m.label}
              <span aria-hidden="true" className={cn("inline-block no-underline transition-transform", open === i && "rotate-180")}>
                ▾
              </span>
            </button>
          </li>
        ))}
        {links.map((l) => (
          <li key={l.href}>
            <NavLink href={l.href} current={pathname === l.href} className={barItem}>
              {l.label}
            </NavLink>
          </li>
        ))}
      </ul>
      {menus.map((m, i) => (
        <div
          key={m.label}
          id={`${id}-p${i}`}
          hidden={open !== i}
          className="px-page absolute inset-x-0 top-full z-20 border-b border-line bg-card pt-6 pb-8 shadow-[0_12px_24px_rgba(15,31,71,0.12)]"
        >
          <div className="animate-rise grid grid-cols-[repeat(auto-fit,minmax(190px,1fr))] gap-6 [--d:0s] [animation-duration:.3s]">
            {m.groups.map((g) =>
              g.links.some((l) => l.tile) ? <TileGroup key={g.title} g={g} /> : <ListGroup key={g.title} g={g} />,
            )}
          </div>
        </div>
      ))}
    </nav>
  );
}
