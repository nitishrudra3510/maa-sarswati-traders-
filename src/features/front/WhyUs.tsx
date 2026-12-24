import type { CSSProperties } from "react";

// Four confirmed facts only (config/company.ts, config/catalogue.ts).
const FACTS = [
  "Trading since 2012",
  "3 divisions",
  "17 product lines",
  "Based in Nawada, Bihar",
] as const;

export function WhyUs() {
  return (
    <section id="why-us" aria-labelledby="why-h" className="on-dark bg-clay py-[clamp(64px,8vw,128px)] text-white">
      <div className="px-page">
        <h2 id="why-h" className="text-[15px] font-semibold tracking-[.16em] uppercase">
          Why Maa Sarswati
        </h2>
        <ul className="mt-[clamp(24px,3vw,48px)] list-none p-0">
          {FACTS.map((f, i) => (
            <li
              key={f}
              data-mask
              style={{ "--md": `${i * 0.1}s` } as CSSProperties}
              className="border-t border-white/40 py-[clamp(20px,3vw,40px)] font-display text-[clamp(36px,7vw,104px)] leading-[1.1] font-bold tracking-[-0.025em] last:border-b"
            >
              {f}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
