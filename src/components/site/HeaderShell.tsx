"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Sticky header. The menu row (passed as `nav`) sits just under the header and slides
 * behind it when scrolling down, and comes back when scrolling up. Transform only.
 */
export function HeaderShell({ children, nav }: { children: ReactNode; nav?: ReactNode }) {
  const [hideNav, setHideNav] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    if (!nav) return;
    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - lastY.current;
      if (Math.abs(dy) < 6) return;
      setHideNav(dy > 0 && y > 160);
      lastY.current = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [nav]);

  return (
    <header className={nav ? "sticky top-0 z-40 isolate min-[900px]:mb-[50px]" : "sticky top-0 z-40"}>
      {children}
      {nav && (
        <div
          inert={hideNav}
          className="absolute inset-x-0 top-full -z-10 transition-transform duration-300"
          style={{ transform: hideNav ? "translateY(-100%)" : "none" }}
        >
          {nav}
        </div>
      )}
    </header>
  );
}
