"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { useContact } from "@/features/settings/ContactProvider";
import { accountLink, callLink, frontPageLinks, loginLink, quoteLink, signupLink, visibleLinks, whatsappLink } from "@/config/menu";
import { useSignedIn } from "@/features/auth/AuthLinks";
import { Icon } from "./icons";

const item = (i: number) => ({ "--i": i }) as CSSProperties;

/**
 * Phone menu, under 1280px. A native modal <dialog> fills the screen: focus stays inside,
 * the page behind cannot be scrolled, Escape closes it and focus returns to the Menu button.
 * It also closes after a link is used, on a page change and when the screen grows past 1280px.
 */
export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const links = visibleLinks([...frontPageLinks, quoteLink]);
  const signedIn = useSignedIn();
  const contact = useContact();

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
    if (!open) root.style.overflow = "";
  }, [open]);

  // close when the page changes
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  // close if the screen becomes wide (the header row shows again)
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1280px)");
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
        className="btn btn-ghost flex-none px-4 sm:px-5 xl:hidden"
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
          const items = [...e.currentTarget.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")].filter(
            (el) => el.offsetParent !== null,
          );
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
        className="on-dark m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-forest p-0 text-white backdrop:bg-forest"
      >
        <div className="flex h-full flex-col">
          <div className="px-page flex h-[72px] flex-none items-center justify-between gap-3">
            <span className="flex min-w-0 items-center gap-3">
              <Image src="/logo.jpg" alt="" width={44} height={44} className="size-11 flex-none rounded-full object-cover" />
              <span className="font-display text-[18px] leading-tight font-semibold">Maa Sarswati</span>
            </span>
            <button type="button" onClick={close} className="btn btn-ghost px-5" autoFocus>
              <Icon name="close" className="size-5" />
              Close
            </button>
          </div>

          <nav aria-label="Menu" className="px-page min-h-0 flex-1 overflow-y-auto overscroll-contain py-4">
            <ul>
              {links.map((l, i) => (
                <li key={l.href} className="menu-item border-b border-white/20" style={item(i)}>
                  <a href={l.href} className="flex min-h-[64px] flex-col justify-center py-3 no-underline">
                    <span className="font-display text-[clamp(28px,8vw,40px)] leading-[1.1] font-semibold">{l.label}</span>
                    {l.hi && (
                      <span lang="hi" className="font-hindi mt-1 text-[18px] leading-[1.5] text-cream-text">
                        {l.hi}
                      </span>
                    )}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="menu-item px-page grid flex-none grid-cols-2 gap-3 pt-3 pb-[max(20px,env(safe-area-inset-bottom))]" style={item(links.length)}>
            {signedIn ? (
              <a href={accountLink.href} className="btn btn-marigold col-span-2">
                {accountLink.label}
              </a>
            ) : (
              <>
                <a href={loginLink.href} className="btn btn-ghost">
                  {loginLink.label}
                </a>
                <a href={signupLink.href} className="btn btn-marigold">
                  {signupLink.label}
                </a>
              </>
            )}
            {contact.phoneHref && (
              <a href={contact.phoneHref} className="btn btn-ghost">
                <Icon name="phone" className="size-5" />
                {callLink.label}
                <span className="sr-only"> {contact.phoneDisplay}</span>
              </a>
            )}
            {contact.whatsappHref && (
              <a href={contact.whatsappHref} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                {whatsappLink.label}
              </a>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
