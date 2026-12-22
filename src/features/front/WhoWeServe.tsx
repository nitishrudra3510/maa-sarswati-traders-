import Image from "next/image";
import type { CSSProperties } from "react";
import { company } from "@/config/company";

type Tile = {
  title: string;
  line: string;
  action: string;
  message: string;
  photo?: string;
  alt?: string;
  focus?: string;
  /** Hindi word on a marigold colour block, used instead of a photo. */
  word?: string;
  /** Grid placement on desktop (12 columns, 2 rows). */
  place: string;
};

// Stock photos (docs/photo-credits.md). None is used in Farm to Site, the section above.
const TILES: Tile[] = [
  {
    title: "Farmers",
    line: "Bring your harvest to a buyer you can call.",
    action: "Sell your crop",
    message: "Hello, I am a farmer and I would like to sell my crop. Please tell me how to start.",
    photo: "/photos/fertilizer-field.jpg",
    alt: "A hand spreading fertilizer over a green field",
    focus: "40% 30%",
    place: "lg:col-span-5 lg:row-span-2",
  },
  {
    title: "Businesses",
    line: "Steady supply for bulk and regular orders.",
    action: "Ask for a rate",
    message: "Hello, I run a business and would like a rate for a regular supply.",
    photo: "/photos/cement-bags.jpg",
    alt: "Cement bags stacked on a wooden pallet",
    focus: "50% 50%",
    place: "lg:col-span-4",
  },
  {
    title: "Builders",
    line: "Cement and steel for the site you are building.",
    action: "Ask for a rate",
    message: "Hello, I am a builder. Please send me rates for cement and steel.",
    photo: "/photos/building-site.jpg",
    alt: "Two workers laying a brick wall on a building site",
    focus: "45% 40%",
    place: "lg:col-span-3",
  },
  {
    title: "Shops",
    line: "Stock your shelves with grain, pulses and khad.",
    action: "Ask for a rate",
    message: "Hello, I own a shop. Please send me rates for stocking up.",
    word: "दुकान",
    place: "lg:col-span-3",
  },
  {
    title: "Families",
    line: "Grain and pulses for the home, in the quantity you need.",
    action: "Ask for a rate",
    message: "Hello, I would like a rate for grain and pulses for my home.",
    photo: "/photos/pulses-closeup.jpg",
    alt: "Close-up of dried pulses",
    focus: "50% 50%",
    place: "lg:col-span-4",
  },
];

const link = (message: string) => `${company.whatsappHref}?text=${encodeURIComponent(message)}`;

export function WhoWeServe() {
  return (
    <section id="who-we-serve" aria-labelledby="serve-h" className="scroll-mt-20 bg-pale-green py-[clamp(64px,8vw,128px)] text-dark">
      <div className="px-page">
        <p className="text-[15px] font-semibold tracking-[.16em] text-leaf uppercase">Who we serve</p>
        <h2 id="serve-h" data-lines className="mt-4 max-w-[18em] text-[clamp(34px,4.4vw,64px)] leading-[1.06] tracking-[-0.025em]">
          <span className="line" style={{ "--i": 0 } as CSSProperties}>
            <span>Made for the people who buy from us</span>
          </span>
        </h2>
      </div>

      <ul className="px-page mt-[clamp(32px,4vw,56px)] grid list-none grid-cols-2 gap-3 p-0 sm:gap-4 lg:auto-rows-[clamp(240px,26vw,340px)] lg:grid-cols-12">
        {TILES.map((t, i) => (
          <li
            key={t.title}
            data-mask
            style={{ "--md": `${i * 0.1}s` } as CSSProperties}
            className={`flex min-w-0 ${i === 0 ? "col-span-2" : ""} ${t.place}`}
          >
            <a
              href={link(t.message)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${t.title}: ${t.action} on WhatsApp`}
              className={`ws-tile group relative isolate flex w-full flex-col justify-end overflow-hidden rounded-[22px] no-underline ${t.photo ? "text-white" : "text-dark"} ${
                i === 0 ? "min-h-[380px]" : "min-h-[270px]"
              } lg:min-h-0`}
            >
              {t.photo ? (
                <>
                  <Image
                    src={t.photo}
                    alt={t.alt ?? ""}
                    fill
                    sizes={i === 0 ? "(min-width: 1024px) 42vw, 100vw" : "(min-width: 1024px) 33vw, 50vw"}
                    quality={70}
                    className="ws-photo -z-10 object-cover"
                    style={{ objectPosition: t.focus }}
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 -z-10"
                    style={{ background: "linear-gradient(to top, rgb(18 55 42) 0%, rgb(18 55 42 / .94) 38%, rgb(18 55 42 / .55) 70%, rgb(18 55 42 / .3) 100%)" }}
                  />
                </>
              ) : (
                <span aria-hidden="true" className="absolute inset-0 -z-10 bg-marigold">
                  <span lang="hi" className="absolute inset-x-0 top-[6%] text-center font-display text-[clamp(44px,6vw,96px)] leading-[1.3] font-bold text-dark/25">
                    {t.word}
                  </span>
                </span>
              )}
              <span className="block p-[clamp(16px,2vw,28px)]">
                <span className="block font-display text-[clamp(24px,2.4vw,36px)] leading-[1.15] font-bold">{t.title}</span>
                <span className="mt-1.5 block max-w-[26em] text-[16px] leading-[1.5]">{t.line}</span>
                <span className={`mt-3 inline-flex min-h-11 items-center gap-2 border-b-2 text-[16px] font-semibold ${t.photo ? "border-marigold text-marigold" : "border-dark text-dark"}`}>
                  {t.action} <span aria-hidden="true">→</span>
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
