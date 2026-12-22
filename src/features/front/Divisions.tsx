import Image from "next/image";
import type { CSSProperties } from "react";
import { divisions, productsIn, type DivisionId } from "@/config/catalogue";
import { company } from "@/config/company";

type Panel = {
  photo: string;
  /** Honest description of the stock photo. Never "our ..." */
  alt: string;
  /** object-position for the photo crop */
  focus: string;
  line: string;
  /** Overlay colour behind the text (contrast 4.5:1 or more with white). */
  tint: string;
};

// Stock photos (docs/photo-credits.md). Replace by editing scripts/photos.mjs.
const PANELS: Record<DivisionId, Panel> = {
  agri: {
    photo: "/photos/wheat-field.jpg",
    alt: "Ripe wheat standing in a field",
    focus: "40% 70%",
    line: "Grain, pulses and seeds, by the bag or by the lot.",
    tint: "18 55 42", // deep green
  },
  fert: {
    photo: "/photos/fertilizer-field.jpg",
    alt: "A hand spreading fertilizer over a green rice field",
    focus: "40% 30%",
    line: "Khad for every season, for farmers and shops.",
    tint: "47 107 60", // leaf green
  },
  build: {
    photo: "/photos/building-site.jpg",
    alt: "Two workers laying a brick wall on a building site",
    focus: "45% 40%",
    line: "Cement, steel and fittings, from one bag to a truck.",
    tint: "168 67 42", // clay
  },
};

const ask = (name: string) =>
  `${company.whatsappHref}?text=${encodeURIComponent(`Hello, please send me today's rates for ${name.toLowerCase()}.`)}`;

export function Divisions() {
  return (
    <section id="divisions" aria-labelledby="divisions-h" className="scroll-mt-20 bg-sand-soft py-[clamp(64px,8vw,128px)] text-dark">
      <div className="px-page grid gap-x-14 gap-y-5 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <p className="text-[15px] font-semibold tracking-[.16em] text-clay uppercase">What we supply</p>
          <h2 id="divisions-h" data-lines className="mt-4 text-[clamp(34px,4.4vw,64px)] leading-[1.06] tracking-[-0.025em]">
            <span className="line" style={{ "--i": 0 } as CSSProperties}>
              <span>Three divisions.</span>
            </span>
            <span className="line" style={{ "--i": 1 } as CSSProperties}>
              <span>One company in Nawada.</span>
            </span>
          </h2>
        </div>
        <p className="text-[18px] leading-[1.65] text-[#3d4a42] lg:col-span-5 lg:pb-2" data-reveal>
          Grain from the field, khad for the next season and material for the house you are building. Pick a division to
          ask for today’s rates on WhatsApp.
        </p>
      </div>

      <ul className="px-page mt-[clamp(36px,4.5vw,64px)] flex flex-col gap-4 lg:h-[clamp(540px,68vh,700px)] lg:flex-row">
        {divisions.map((div, i) => {
          const p = PANELS[div.id];
          const names = productsIn(div.id).map((x) => x.nameEn);
          return (
            <li key={div.id} data-mask className="dv-panel flex min-w-0" style={{ "--md": `${i * 0.12}s` } as CSSProperties}>
              <div className="flex w-full">
                <a
                  href={ask(div.nameEn)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${div.nameEn}: ${names.join(", ")}. Ask for today’s rates on WhatsApp`}
                  className="dv-panel-link group relative isolate flex min-h-[440px] w-full flex-col justify-end overflow-hidden rounded-[22px] text-white no-underline sm:min-h-[420px] lg:min-h-0"
                >
                  <Image
                    src={p.photo}
                    alt={p.alt}
                    fill
                    sizes="(min-width: 1024px) 50vw, 100vw"
                    quality={70}
                    className="dv-photo -z-10 object-cover"
                    style={{ objectPosition: p.focus }}
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 -z-10"
                    style={{
                      background: `linear-gradient(to top, rgb(${p.tint}) 0%, rgb(${p.tint} / .97) 42%, rgb(${p.tint} / .6) 66%, rgb(${p.tint} / .1) 100%)`,
                    }}
                  />
                  <span className="flex items-start justify-between gap-4 p-[clamp(22px,2.4vw,36px)] pb-0">
                    <span className="font-display text-[15px] font-semibold tracking-[.16em]">0{i + 1}</span>
                  </span>
                  <span className="mt-auto block p-[clamp(22px,2.4vw,36px)]">
                    <span lang="hi" className="block font-display text-[clamp(52px,5vw,84px)] leading-[1.3] font-bold">
                      {div.nameHi}
                    </span>
                    <span className="mt-1 flex items-center justify-between gap-4">
                      <span className="font-display text-[clamp(22px,1.8vw,28px)] leading-tight font-semibold">{div.nameEn}</span>
                      <span aria-hidden="true" className="dv-arrow flex size-12 flex-none items-center justify-center rounded-full bg-marigold text-[22px] text-dark">
                        →
                      </span>
                    </span>
                    <span className="mt-2 block max-w-[30em] text-[17px] leading-[1.55]">{p.line}</span>
                    <span className="dv-names mt-4 block border-t border-white/35 pt-4 text-[16px] leading-[1.7] font-medium">
                      {names.join(" · ")}
                    </span>
                  </span>
                </a>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
