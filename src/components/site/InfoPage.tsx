import type { ReactNode } from "react";

/** Green title band and a readable column of text. Used by About, Contact, Privacy and Terms. */
export function InfoPage({ title, intro, children, wide }: { title: string; intro?: ReactNode; children: ReactNode; wide?: boolean }) {
  return (
    <main id="main" className="bg-cream text-dark">
      <div className="on-dark bg-forest pt-[calc(72px+clamp(24px,4vw,56px))] pb-[clamp(24px,4vw,56px)] text-white lg:pt-[calc(84px+clamp(24px,4vw,56px))]">
        <div className="px-page">
          <h1 className="font-display text-[clamp(36px,4.5vw,60px)] leading-[1.15] font-bold">{title}</h1>
          {intro && <p className="mt-2 max-w-[34em] text-[18px] leading-[1.6] text-cream-text">{intro}</p>}
        </div>
      </div>
      <div className="px-page py-[clamp(32px,5vw,72px)]">
        <div className={wide ? "" : "max-w-[44em]"}>{children}</div>
      </div>
    </main>
  );
}

/** A titled block of prose. */
export function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="mt-10 first:mt-0">
      <h2 id={id} className="font-display text-[clamp(24px,2.6vw,32px)] leading-[1.2] font-semibold">{title}</h2>
      <div className="mt-3 space-y-3 text-[18px] leading-[1.7] [&_a]:font-semibold [&_a]:underline [&_a]:underline-offset-4 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-6">{children}</div>
    </section>
  );
}
