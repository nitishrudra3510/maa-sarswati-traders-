import Image from "next/image";
import type { CSSProperties } from "react";
import { productBySlug } from "@/config/catalogue";
import { company } from "@/config/company";
import { ProductCarousel } from "./ProductCarousel";

type Pick = {
  slug: string;
  /** Stock photo, only where it honestly matches the product. Otherwise a colour block. */
  photo?: { src: string; alt: string; focus: string };
  /** Selling unit shown on the card. Not confirmed by the owner yet. */
  unit: string;
};

const PICKS: Pick[] = [
  { slug: "wheat", unit: "Per quintal", photo: { src: "/photos/wheat-closeup.jpg", alt: "Close-up of ripe wheat ears", focus: "50% 50%" } },
  { slug: "rice", unit: "Per quintal" },
  { slug: "masoor", unit: "Per quintal" },
  { slug: "dap", unit: "Per bag", photo: { src: "/photos/fertilizer-field.jpg", alt: "A hand spreading fertilizer over a green field", focus: "40% 30%" } },
  { slug: "cement", unit: "Per bag", photo: { src: "/photos/cement-bags.jpg", alt: "Cement bags stacked on a wooden pallet", focus: "50% 50%" } },
  { slug: "tmt", unit: "Per tonne", photo: { src: "/photos/steel-bars.jpg", alt: "Bundled steel reinforcement bars", focus: "50% 50%" } },
];

const ask = (name: string) =>
  `${company.whatsappHref}?text=${encodeURIComponent(`Hello, please send me today's rate for ${name}.`)}`;

export function Products() {
  return (
    <section id="products" aria-labelledby="products-h" className="scroll-mt-20 bg-cream py-[clamp(64px,8vw,128px)] text-dark">
      <div className="px-page max-w-[52em]">
        <p className="text-[15px] font-semibold tracking-[.16em] text-clay uppercase">Popular products</p>
        <h2 id="products-h" data-lines className="mt-4 text-[clamp(34px,4.4vw,64px)] leading-[1.06] tracking-[-0.025em]">
          <span className="line" style={{ "--i": 0 } as CSSProperties}>
            <span>What people ask for most.</span>
          </span>
        </h2>
        <p className="mt-5 max-w-[34em] text-[18px] leading-[1.65] text-[#3d4a42]" data-reveal>
          Rates change every day, so we do not print a price here. Tap the button and we send today’s rate on WhatsApp.
        </p>
      </div>

      <div className="mt-[clamp(28px,3.5vw,48px)]">
        <ProductCarousel label="Popular products">
          {PICKS.map((pick, i) => {
            const p = productBySlug(pick.slug);
            if (!p) return null;
            return (
              <li
                key={p.slug}
                data-reveal
                style={{ transitionDelay: `${Math.min(i, 3) * 0.1}s` }}
                className="pc-card w-[78%] flex-none snap-start sm:w-[52%] lg:w-[calc((100%-40px)/3)]"
              >
                <article className="flex h-full flex-col overflow-hidden rounded-[22px] border border-line bg-white">
                  <div className="relative aspect-[4/3] overflow-hidden" style={{ background: p.tileBg }}>
                    {pick.photo ? (
                      <Image
                        src={pick.photo.src}
                        alt={pick.photo.alt}
                        fill
                        sizes="(min-width: 1024px) 30vw, 78vw"
                        quality={70}
                        className="object-cover"
                        style={{ objectPosition: pick.photo.focus }}
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        lang="hi"
                        className="absolute inset-0 flex items-center justify-center font-display text-[clamp(64px,7vw,104px)] leading-[1.3] font-bold"
                        style={{ color: p.tileInk }}
                      >
                        {p.nameHi}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-[clamp(20px,2vw,28px)]">
                    <h3 lang="hi" className="font-display text-[clamp(30px,2.6vw,40px)] leading-[1.3] font-bold">
                      {p.nameHi}
                    </h3>
                    <p className="text-[18px] font-semibold">{p.nameEn}</p>
                    <p className="mt-1 text-[16px] text-[#4a5750]">{pick.unit}</p>
                    <a
                      href={ask(p.nameEn)}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Ask today’s rate for ${p.nameEn} on WhatsApp`}
                      className="btn btn-marigold mt-6 w-full"
                    >
                      Ask today’s rate <span className="arr" aria-hidden="true">→</span>
                    </a>
                  </div>
                </article>
              </li>
            );
          })}
        </ProductCarousel>
      </div>
    </section>
  );
}
