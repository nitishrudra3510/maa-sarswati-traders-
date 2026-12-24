import Link from "next/link";
import type { ReactNode } from "react";

const TABS = [
  { href: "/account", label: "Overview" },
  { href: "/account/enquiries", label: "My enquiries" },
  { href: "/account/profile", label: "Profile" },
] as const;

/** Heading and tab links shared by the /account pages. Pages call it with the tab that is open. */
export function AccountShell({ current, title, intro, children }: { current: (typeof TABS)[number]["href"]; title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <main id="main" className="min-h-dvh bg-cream pt-[calc(72px+clamp(24px,4vw,56px))] pb-20 text-dark lg:pt-[calc(84px+clamp(24px,4vw,56px))]">
      <div className="px-page">
        <h1 className="font-display text-[clamp(32px,4vw,52px)] leading-[1.1] font-bold">{title}</h1>
        {intro && <p className="mt-2 max-w-[36em] text-[18px] leading-[1.6] text-[#3d4a42]">{intro}</p>}
        <nav aria-label="My account" className="mt-6 flex flex-wrap gap-x-6 border-b border-line">
          {TABS.map((t) => (
            <Link
              key={t.href}
              href={t.href}
              aria-current={t.href === current ? "page" : undefined}
              className={`inline-flex min-h-11 items-center border-b-4 pt-1 text-[17px] no-underline ${t.href === current ? "border-forest font-semibold" : "border-transparent hover:border-line"}`}
            >
              {t.label}
            </Link>
          ))}
        </nav>
        <div className="mt-8">{children}</div>
      </div>
    </main>
  );
}

export const panel = "rounded-[18px] border border-line bg-white p-5 sm:p-6";
