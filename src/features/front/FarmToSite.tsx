"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";

type Step = {
  title: string;
  text: string;
  /** Stock photo. Without one, a colour block with a Hindi word is used. */
  photo?: { src: string; alt: string; focus: string; tint?: string };
  block: { bg: string; ink: string; word: string };
};

const STEPS: Step[] = [
  {
    title: "Buy from farmers",
    text: "We buy crops from farmers.",
    photo: { src: "/photos/farmer-harvest.jpg", alt: "Hands gathering cut wheat in a field", focus: "50% 50%" },
    block: { bg: "#3f6f1d", ink: "#ffffff", word: "खरीद" },
  },
  {
    title: "Check and store",
    text: "Goods are kept in our store until they are sold or sent.",
    photo: { src: "/photos/grain-sacks.jpg", alt: "Sacks of grain stacked together", focus: "50% 50%", tint: "18 55 42" },
    block: { bg: "#1c4a39", ink: "#ffe28a", word: "भंडारण" },
  },
  {
    title: "Load",
    text: "Orders are loaded on the truck, from a few bags to a full load.",
    block: { bg: "#a8432a", ink: "#ffffff", word: "लोडिंग" },
  },
  {
    title: "Deliver",
    text: "The load goes to your shop, farm or building site.",
    photo: { src: "/photos/truck-load.jpg", alt: "A truck carrying a full load of cargo", focus: "50% 55%" },
    block: { bg: "#16306b", ink: "#ffffff", word: "डिलीवरी" },
  },
];

function Media({ step, sizes, priority = false }: { step: Step; sizes: string; priority?: boolean }) {
  const { photo, block } = step;
  return (
    <>
      {photo ? (
        <>
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            sizes={sizes}
            quality={70}
            priority={priority}
            className="object-cover"
            style={{ objectPosition: photo.focus }}
          />
          {photo.tint && (
            <span aria-hidden="true" className="absolute inset-0" style={{ background: `rgb(${photo.tint} / .55)` }} />
          )}
        </>
      ) : (
        <span
          aria-hidden="true"
          lang="hi"
          className="absolute inset-0 flex items-center justify-center font-display text-[clamp(64px,9vw,120px)] leading-[1.3] font-bold"
          style={{ background: block.bg, color: block.ink }}
        >
          {block.word}
        </span>
      )}
    </>
  );
}

export function FarmToSite() {
  const [active, setActive] = useState(0);
  const refs = useRef<Array<HTMLLIElement | null>>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section id="farm-to-site" aria-labelledby="fs-h" className="on-dark bg-forest py-[clamp(64px,8vw,128px)] text-white">
      <div className="px-page grid gap-x-14 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="text-[15px] font-semibold tracking-[.16em] text-marigold uppercase">How it reaches you</p>
          <h2 id="fs-h" data-lines className="mt-4 text-[clamp(34px,4.4vw,64px)] leading-[1.06] tracking-[-0.025em]">
            <span className="line" style={{ "--i": 0 } as CSSProperties}>
              <span>From the farm to your site</span>
            </span>
          </h2>
        </div>
      </div>

      <div className="px-page mt-[clamp(32px,4vw,56px)] grid gap-x-14 lg:grid-cols-12">
        <ol className="fs-steps m-0 flex list-none flex-col gap-12 p-0 sm:gap-14 lg:col-span-6 lg:gap-0">
          {STEPS.map((s, i) => (
            <li
              key={s.title}
              data-i={i}
              ref={(el) => {
                refs.current[i] = el;
              }}
              data-active={active === i ? "" : undefined}
              className="fs-step flex flex-col gap-5 lg:min-h-[62vh] lg:justify-center"
            >
              <div className="fs-inline relative aspect-[4/3] overflow-hidden rounded-[22px] bg-forest-2">
                <Media step={s} sizes="(min-width: 640px) 80vw, 100vw" />
              </div>
              <div className="fs-body border-l-4 border-white/25 pl-5">
                <p className="fs-num font-display text-[15px] font-semibold tracking-[.16em]">STEP 0{i + 1}</p>
                <h3 className="fs-title mt-1 font-display text-[clamp(28px,3vw,44px)] leading-[1.15] font-bold">{s.title}</h3>
                <p className="mt-2 max-w-[28em] text-[18px] leading-[1.65] text-cream-text">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="fs-sticky relative lg:col-span-6" aria-hidden="true">
          <div className="sticky top-[calc(50vh-min(36vh,300px))] aspect-[4/5] max-h-[72vh] w-full overflow-hidden rounded-[22px] bg-forest-2">
            {STEPS.map((s, i) => (
              <div key={s.title} data-on={active === i ? "" : undefined} className="fs-photo absolute inset-0">
                <Media step={s} sizes="(min-width: 1024px) 45vw, 0px" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
