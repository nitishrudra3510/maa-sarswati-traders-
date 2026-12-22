"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useContact } from "@/features/settings/ContactProvider";
import { helpLinks, visibleLinks } from "@/config/menu";
import { Icon } from "./icons";
import { NavLink } from "./NavLink";

/** Floating help button, 700px and up (the bottom bar does this job on phones). */
export function HelpBox() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const id = useId();
  const links = visibleLinks(helpLinks);
  const contact = useContact();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btn.current?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <div ref={ref} className="fixed right-5 bottom-5 z-30 hidden w-[320px] max-w-[calc(100vw-40px)] min-[700px]:block">
      {open && (
        <div id={id} className="animate-rise mb-2.5 rounded-card border border-line bg-card p-5 shadow-[0_6px_24px_rgba(15,31,71,0.25)] [animation-duration:.3s]">
          <h2 className="text-[21px]">How can we help?</h2>
          <div className="mt-2 flex flex-col">
            {links.map((l) => (
              <NavLink key={l.href} href={l.href} className="border-t border-line py-2.5 font-semibold no-underline">
                {l.label}
              </NavLink>
            ))}
            {contact.phoneHref && (
              <a href={contact.phoneHref} className="border-t border-line py-2.5 font-semibold no-underline">
                Call {contact.phoneDisplay}
              </a>
            )}
            {contact.whatsappHref && (
              <a href={contact.whatsappHref} target="_blank" rel="noopener noreferrer" className="border-t border-line py-2.5 font-semibold no-underline">
                WhatsApp {contact.phoneDisplay}
              </a>
            )}
          </div>
        </div>
      )}
      <div className="text-right">
        <button
          ref={btn}
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Close help" : "Help and WhatsApp"}
          className="inline-flex size-[68px] flex-col items-center justify-center rounded-full border-2 border-white/80 bg-forest text-[14px] leading-none font-semibold text-white shadow-[0_4px_14px_rgba(15,31,71,0.3)] hover:bg-forest-2"
        >
          {open ? (
            <span aria-hidden="true" className="text-[26px] leading-none">✕</span>
          ) : (
            <>
              <Icon name="chat" className="mb-1 size-6" />
              <span aria-hidden="true">Help</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
