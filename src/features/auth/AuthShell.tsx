import type { ReactNode } from "react";
import { FrontHeader } from "@/components/site/FrontHeader";
import { WheatField } from "@/features/front/WheatField";
import "@/features/front/front.css";
import "./auth.css";

/**
 * Form on one side, deep green panel with the wheat illustration on the other.
 * Under 1024px (phones and tablets) only the form shows.
 */
export function AuthShell({ title, intro, children }: { title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <>
      <FrontHeader solid />
      <main id="main" className="min-h-dvh bg-cream pt-[72px] text-dark lg:grid lg:grid-cols-2 lg:pt-[84px]">
        <div className="px-page flex items-start justify-center py-[clamp(28px,5vw,64px)] lg:items-center">
          <div className="w-full max-w-[34em]">
            <h1 className="font-display text-[clamp(32px,4vw,48px)] leading-[1.1] font-bold">{title}</h1>
            {intro && <p className="mt-3 text-[18px] leading-[1.6] text-[#3d4a42]">{intro}</p>}
            <div className="mt-7">{children}</div>
          </div>
        </div>
        <aside aria-hidden="true" className="on-dark relative hidden overflow-hidden bg-forest text-white lg:block">
          <div className="absolute inset-0">
            <WheatField />
          </div>
          <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-forest via-forest/85 to-transparent px-[clamp(32px,5vw,72px)] pt-[clamp(40px,6vw,88px)] pb-24">
            <p className="font-display text-[clamp(30px,3vw,44px)] leading-[1.15] font-semibold">Grain, khad and building materials, from Nawada.</p>
            <p lang="hi" className="mt-3 text-[clamp(20px,1.8vw,26px)] text-cream-text">अनाज · खाद · निर्माण सामग्री</p>
          </div>
        </aside>
      </main>
    </>
  );
}
