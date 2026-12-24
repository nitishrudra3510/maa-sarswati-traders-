"use client";

import { useEffect } from "react";

export const LEAVE_WARNING = "You have changes that are not saved. Leave this page and lose them?";

/**
 * Warns before leaving a page with unsaved changes: closing the tab, reloading, using a link
 * on the page, or sending another form on the page. `ownFormId` is the form that saves them.
 */
export function useUnsavedGuard(dirty: boolean, ownFormId: string) {
  useEffect(() => {
    if (!dirty) return;
    const onUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.href.startsWith("mailto:") || a.href.startsWith("tel:")) return;
      if (a.pathname === location.pathname && a.search === location.search && a.hash) return; // same-page anchor
      if (!window.confirm(LEAVE_WARNING)) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    const onSubmit = (e: SubmitEvent) => {
      const f = e.target as HTMLFormElement | null;
      if (f && f.id !== ownFormId && !window.confirm(LEAVE_WARNING)) e.preventDefault();
    };
    window.addEventListener("beforeunload", onUnload);
    document.addEventListener("click", onClick, true);
    document.addEventListener("submit", onSubmit, true);
    return () => {
      window.removeEventListener("beforeunload", onUnload);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("submit", onSubmit, true);
    };
  }, [dirty, ownFormId]);
}
