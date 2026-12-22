"use client";

import { usePathname } from "next/navigation";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import {
  accountLinks,
  canShow,
  contactLinks,
  frontPageLinks,
  mainMenus,
  modeLinks,
  searchAction,
  topLinks,
  utilityLinks,
  visibleLinks,
  visibleMenus,
} from "@/config/menu";
import { cn } from "@/lib/cn";
import { buttonClass } from "../ui/Button";
import { Icon } from "./icons";
import { Logo } from "./Logo";
import { NavLink } from "./NavLink";

const rowLink = "block border-t border-line py-3.5 text-[19px] font-semibold no-underline";

/**
 * Phone menu, under 900px. A native modal <dialog> fills the screen: focus stays inside,
 * the page behind cannot be scrolled, Escape closes it and focus returns to the Menu button.
 * It also closes on a page change and when the screen grows past 900px.
 */
export function MobileMenu({ dark = false }: { dark?: boolean }) {
  const [open, setOpen] = useState(false);
  const [group, setGroup] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const baseId = useId();

  const menus = visibleMenus(mainMenus);
  const onFront = pathname === "/";

  // open / close the native dialog and lock page scroll
  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    const root = document.documentElement;
    if (open && !d.open) {
      d.showModal();
      root.style.overflow = "hidden";
    } else if (!open && d.open) {
      d.close();
    }
    if (!open) {
      root.style.overflow = "";
    }
  }, [open]);

  // close when the page changes
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
    setGroup(null);
  }

  // close if the screen becomes wide (menu row shows again)
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 900px)");
    const onChange = () => mq.matches && setOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Next keeps hidden routes mounted (Activity); reset when hidden.
  useLayoutEffect(() => {
    const d = dialogRef.current;
    return () => {
      d?.close();
      document.documentElement.style.overflow = "";
    };
  }, []);

  const close = () => {
    setOpen(false);
    buttonRef.current?.focus();
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className={cn(dark ? "btn btn-ghost px-5" : buttonClass("outline"), dark ? "" : "px-3.5", "min-[900px]:hidden")}
      >
        <Icon name="menu" className="size-5" />
        Menu
      </button>

      <dialog
        ref={dialogRef}
        aria-label="Menu"
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onClose={() => setOpen(false)}
        onKeyDown={(e) => {
          // keep Tab inside the menu: wrap from last to first and back
          if (e.key !== "Tab") return;
          const items = [
            ...e.currentTarget.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input:not([disabled])"),
          ].filter((el) => el.offsetParent !== null);
          const first = items[0];
          const last = items[items.length - 1];
          if (!first || !last) return;
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }}
        onClick={(e) => {
          // a link inside was used: close (covers same-page # links)
          if ((e.target as HTMLElement).closest("a")) setOpen(false);
        }}
        className="on-light m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-cream p-0 text-ink backdrop:bg-navy-deep/60 open:animate-rise"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-line bg-cream px-[18px] py-3">
          <Logo />
          <button type="button" onClick={close} className={cn(buttonClass("outline"), "px-3.5")} autoFocus>
            <Icon name="close" className="size-5" />
            Close
          </button>
        </div>

        <nav aria-label="Menu" className="px-[18px] pt-2 pb-10">
          {visibleLinks(modeLinks).length > 0 && (
            <div className="flex gap-2 py-2">
              {visibleLinks(modeLinks).map((l) => (
                <NavLink key={l.href} href={l.href} current={pathname === l.href} className={cn(buttonClass("outline"), "flex-1 px-2 text-[16px]")}>
                  {l.label}
                </NavLink>
              ))}
            </div>
          )}

          {canShow(searchAction) && (
            <form action={searchAction} role="search" className="py-2">
              <label htmlFor={`${baseId}-q`} className="sr-only">
                Search products
              </label>
              <input
                id={`${baseId}-q`}
                name="q"
                type="search"
                placeholder="Search products"
                className="block min-h-12 w-full rounded-ctl border border-field-line bg-card px-3 text-[17px]"
              />
            </form>
          )}

          {onFront && (
            <>
              <p className="pt-3 pb-1 text-[15px] font-semibold text-muted">On this page</p>
              {frontPageLinks.map((l) => (
                <NavLink key={l.href} href={l.href} className={rowLink}>
                  {l.label}
                </NavLink>
              ))}
            </>
          )}

          {menus.map((m, i) => {
            const isOpen = group === i;
            const panelId = `${baseId}-g${i}`;
            return (
              <div key={m.label} className="border-t border-line">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setGroup(isOpen ? null : i)}
                  className="flex min-h-12 w-full items-center justify-between py-3 text-left text-[19px] font-semibold"
                >
                  {m.label}
                  <span aria-hidden="true" className={cn("transition-transform", isOpen && "rotate-180")}>
                    ▾
                  </span>
                </button>
                {isOpen && (
                  <div id={panelId} className="pb-3 pl-3.5">
                    {m.groups.map((g) => (
                      <div key={g.title} className="py-1">
                        {g.href ? (
                          <NavLink href={g.href} className="block py-2.5 text-[18px] font-semibold no-underline">
                            {g.title}
                          </NavLink>
                        ) : (
                          <p className="py-2.5 text-[18px] font-semibold">{g.title}</p>
                        )}
                        <div className={cn("gap-2 pb-2", g.links.some((l) => l.tile) ? "grid grid-cols-3" : "flex flex-wrap")}>
                          {g.links.map((l) =>
                            l.tile ? (
                              <NavLink
                                key={l.label}
                                href={l.href}
                                className="flex min-h-[70px] flex-col items-center justify-center rounded-ctl p-1 text-center no-underline"
                                style={{ background: l.tile.bg, color: l.tile.ink }}
                              >
                                <span lang="hi" className="font-hindi text-[19px] leading-[1.45] font-extrabold">
                                  {l.hi}
                                </span>
                                <span className="text-[13px] leading-tight font-semibold">{l.label}</span>
                              </NavLink>
                            ) : (
                              <NavLink
                                key={l.label}
                                href={l.href}
                                className="inline-flex min-h-11 items-center rounded-ctl border border-line bg-card px-3 no-underline"
                              >
                                {l.label}
                              </NavLink>
                            ),
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          {[...visibleLinks(topLinks), ...visibleLinks(utilityLinks), ...visibleLinks(accountLinks)].map((l) => (
            <NavLink key={l.label} href={l.href} current={pathname === l.href} className={rowLink}>
              {l.label}
            </NavLink>
          ))}

          <div className="mt-4 grid gap-3 border-t border-line pt-5">
            {contactLinks.map((l, i) => (
              <NavLink key={l.href} href={l.href} className={buttonClass(i === 0 ? "primary" : "green")}>
                {l.label}
              </NavLink>
            ))}
          </div>
        </nav>
      </dialog>
    </>
  );
}
