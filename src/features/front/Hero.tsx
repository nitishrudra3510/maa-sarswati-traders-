import type { CSSProperties } from "react";
import { FRONT_HEADER_ID } from "@/components/site/FrontHeader";
import { company } from "@/config/company";
import { getContact } from "@/features/settings/queries";
import { HeroMotion } from "./HeroMotion";
import { WheatField } from "./WheatField";

const HERO_ID = "top";
const d = (s: string) => ({ "--d": s }) as CSSProperties;

// Floating grain: position, drift, duration, delay (negative = already mid-flight), opacity.
const GRAINS: Array<[string, string, number, number, number, number]> = [
  ["8%", "86%", 18, 22, -3, 0.4],
  ["16%", "62%", -24, 26, -14, 0.3],
  ["27%", "94%", 30, 21, -8, 0.45],
  ["38%", "74%", -18, 24, -19, 0.3],
  ["49%", "90%", 26, 19, -5, 0.4],
  ["58%", "66%", -30, 27, -11, 0.35],
  ["66%", "96%", 20, 23, -16, 0.45],
  ["74%", "58%", -22, 20, -2, 0.3],
  ["82%", "84%", 28, 25, -9, 0.4],
  ["90%", "70%", -16, 22, -20, 0.35],
  ["95%", "92%", 24, 26, -6, 0.3],
  ["4%", "52%", 22, 28, -17, 0.3],
];

export async function Hero() {
  const c = await getContact();
  return (
    <section id={HERO_ID} aria-labelledby="hero-h" className="on-dark relative isolate overflow-hidden bg-forest text-white">
      <HeroMotion heroId={HERO_ID} headerId={FRONT_HEADER_ID} />

      {/* slow floating grain */}
      <div aria-hidden="true" data-parallax="0.3" className="pointer-events-none absolute inset-0 -z-10">
        {GRAINS.map(([left, top, dx, t, delay, o], i) => (
          <span
            key={i}
            className="grain-dot"
            style={{ left, top, "--dx": `${dx}px`, "--t": `${t}s`, "--delay": `${delay}s`, "--o": o } as CSSProperties}
          />
        ))}
      </div>

      <div className="px-page grid min-h-[min(94svh,880px)] items-end gap-x-14 gap-y-10 pt-[calc(72px+clamp(32px,5vw,56px))] lg:min-h-0 lg:grid-cols-12 lg:items-center lg:pt-[calc(84px+clamp(12px,1.5vw,24px))] lg:pb-[clamp(32px,4vw,64px)]">
        <div className="pb-2 lg:col-span-7 lg:self-center lg:pb-0">
          <p className="hero-fade flex items-center gap-3 text-[15px] font-semibold tracking-[.16em] text-marigold uppercase" style={d("0s")}>
            <span aria-hidden="true" className="h-px w-10 bg-marigold" />
            Since {company.since} · Nawada, Bihar
          </p>
          <h1 id="hero-h" className="mt-6 text-[clamp(40px,4.5vw,84px)] leading-[1.06] tracking-[-0.03em]">
            <span className="hero-line">
              <span style={d(".08s")}>
                Grain from <span className="text-marigold">farmers.</span>
              </span>
            </span>
            <span className="hero-line">
              <span style={d(".2s")}>
                Material for <span className="text-marigold">builders.</span>
              </span>
            </span>
          </h1>
          <p lang="hi" className="hero-fade mt-5 font-display text-[clamp(22px,2.2vw,32px)] leading-[1.5] font-semibold text-cream-text" style={d(".35s")}>
            अनाज · खाद · निर्माण सामग्री
          </p>
          <p className="hero-fade mt-4 max-w-[33em] text-[clamp(17px,1.35vw,19px)] leading-[1.65] text-[#dfe7dc]" style={d(".45s")}>
            Since {company.since} we have bought crops from farmers, and supplied grain, khad, cement and steel to traders,
            shops, building sites and families.
          </p>
          <div className="hero-fade mt-9 flex flex-wrap items-center gap-3 sm:gap-4" style={d(".55s")}>
            <a href="/quote" className="btn btn-marigold">
              Get a quote
            </a>
            <a href="#divisions" className="btn btn-ghost">
              See products <span className="arr" aria-hidden="true">→</span>
            </a>
          </div>
          {c.phoneHref && (
            <p className="hero-fade mt-6 text-[15px] text-cream-text" style={d(".65s")}>
              Or call{" "}
              <a href={c.phoneHref} className="font-semibold text-white">
                {c.phoneDisplay}
              </a>
            </p>
          )}
        </div>

        <div className="relative mx-auto w-full max-w-[360px] sm:max-w-[440px] lg:col-span-5 lg:max-w-none">
          <div data-parallax="0.12" className="relative aspect-[5/6] max-h-[72svh] overflow-hidden rounded-t-full bg-forest-2 max-sm:aspect-[6/5] lg:aspect-[4/5]">
            <WheatField />
            <div aria-hidden="true" className="pointer-events-none absolute inset-3 rounded-t-full border border-b-0 border-marigold/45" />
          </div>
        </div>
      </div>
    </section>
  );
}
