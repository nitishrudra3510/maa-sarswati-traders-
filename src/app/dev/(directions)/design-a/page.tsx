import type { Metadata } from "next";
import { Fraunces, Mukta, Tiro_Devanagari_Hindi } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { company, divisionCopy, divisions, nav, productsIn, whatsappRates } from "@/features/directions/content";
import { PreviewMenu } from "@/features/directions/PreviewMenu";
import "./harvest.css";

export const metadata: Metadata = { title: "Direction A: Harvest", robots: { index: false, follow: false } };

const fraunces = Fraunces({ subsets: ["latin"], weight: "variable", axes: ["SOFT", "opsz"], variable: "--font-fraunces", display: "swap" });
const mukta = Mukta({ subsets: ["devanagari", "latin"], weight: ["400", "500", "600", "700"], variable: "--font-mukta", display: "swap" });
const tiro = Tiro_Devanagari_Hindi({ subsets: ["devanagari", "latin"], weight: "400", variable: "--font-tiro", display: "swap" });

const d = (s: string) => ({ "--d": s }) as CSSProperties;
const rate = (name: string) =>
  `${company.whatsappHref}?text=${encodeURIComponent(`Hello, please send me today's rate for ${name}.`)}`;

/* ---------- Wheat field illustration (hand-built SVG, no images) ---------- */

const STALKS = [
  { x: 52, top: 250, delay: 0.35 },
  { x: 92, top: 196, delay: 0.5 },
  { x: 134, top: 232, delay: 0.25 },
  { x: 176, top: 168, delay: 0.6 },
  { x: 218, top: 214, delay: 0.4 },
  { x: 258, top: 182, delay: 0.7 },
  { x: 298, top: 236, delay: 0.3 },
  { x: 338, top: 204, delay: 0.55 },
];

function Stalk({ x, top, delay, i }: { x: number; top: number; delay: number; i: number }) {
  const grains = [0, 1, 2, 3, 4, 5];
  const lean = i % 2 ? 6 : -6;
  return (
    <g className="da-stalk" style={{ "--gd": `${delay}s` } as CSSProperties}>
      <g className="da-head" style={{ animationDuration: `${5 + (i % 3)}s` }}>
        <path d={`M${x} 480 Q${x + lean} ${(480 + top) / 2} ${x} ${top + 60}`} stroke="#f2a900" strokeWidth="3.5" fill="none" />
        <path d={`M${x} ${top + 150} q${-lean * 3} -8 ${-lean * 4} -34 q${lean * 2.4} 10 ${lean * 4} 34z`} fill="#d79600" />
        {grains.map((k) => {
          const y = top + 14 + k * 9;
          return (
            <g key={k} fill="#f2a900">
              <ellipse cx={x - 5.5} cy={y} rx="4.6" ry="8.5" transform={`rotate(-24 ${x - 5.5} ${y})`} />
              <ellipse cx={x + 5.5} cy={y} rx="4.6" ry="8.5" transform={`rotate(24 ${x + 5.5} ${y})`} />
              <path d={`M${x - 8} ${y - 6} l-9 -20 M${x + 8} ${y - 6} l9 -20`} stroke="#f2a900" strokeWidth="1.2" opacity=".7" />
            </g>
          );
        })}
        <ellipse cx={x} cy={top + 6} rx="4.4" ry="8.5" fill="#f2a900" />
        <path d={`M${x} ${top - 2} v-22`} stroke="#f2a900" strokeWidth="1.2" opacity=".7" />
      </g>
    </g>
  );
}

function WheatField() {
  return (
    <svg viewBox="0 0 400 480" className="block h-full w-full" aria-hidden="true">
      <circle className="da-sun" cx="292" cy="130" r="54" fill="#f2a900" opacity=".9" />
      <path className="da-hill" style={{ "--hd": ".15s" } as CSSProperties} d="M0 330 C90 280 180 290 260 318 S380 330 400 312 V480 H0Z" fill="#a8432a" />
      <path className="da-hill" style={{ "--hd": ".3s" } as CSSProperties} d="M0 380 C110 344 250 350 400 372 V480 H0Z" fill="#0d2a20" />
      {[404, 426, 448].map((y) => (
        <path key={y} d={`M-10 ${y + 20} Q200 ${y - 10} 410 ${y + 16}`} stroke="#1c4a39" strokeWidth="2" fill="none" />
      ))}
      {STALKS.map((s, i) => (
        <Stalk key={s.x} {...s} i={i} />
      ))}
    </svg>
  );
}

/* ---------- Page ---------- */

export default function DesignA() {
  return (
    <div className={`da ${fraunces.variable} ${mukta.variable} ${tiro.variable} min-h-screen`}>
      <p className="px-page bg-[#e9dcc0] py-2 text-[15px]">
        Preview, direction A: <b>Harvest</b>.{" "}
        <Link href="/dev/design-b" className="font-semibold underline">
          See direction B
        </Link>
      </p>

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[var(--w)]">
        <div className="da-dark px-page hidden justify-between bg-[var(--g)] py-1.5 text-[15px] text-[#e9dcc0] md:flex">
          <span>Trading since {company.since} in Nawada, Bihar</span>
          <span className="flex gap-6">
            <a href={company.phoneHref} className="no-underline hover:underline">
              {company.phoneDisplay}
            </a>
            <a href={`mailto:${company.email}`} className="no-underline hover:underline">
              {company.email}
            </a>
          </span>
        </div>
        <div className="px-page flex h-[76px] items-center justify-between gap-4">
          <Link href="/dev/design-a" className="flex min-w-0 items-center gap-3 no-underline">
            <Image src="/logo.jpg" alt="" width={48} height={48} className="size-12 flex-none rounded-full object-cover" />
            <span className="min-w-0 leading-tight">
              <span className="serif block text-[20px] font-semibold whitespace-nowrap sm:text-[23px]">Maa Sarswati</span>
              <span className="block text-[15px] text-[var(--muted)]">Pvt. Ltd. · Nawada</span>
            </span>
          </Link>
          <nav aria-label="Main" className="da-nav hidden gap-9 lg:flex">
            {nav.map((n) => (
              <a key={n.label} href={n.href}>
                {n.label}
              </a>
            ))}
          </nav>
          <a href={whatsappRates} target="_blank" rel="noopener noreferrer" className="da-btn da-btn-g hidden lg:inline-flex">
            Get today’s rates
          </a>
          <div className="flex items-center gap-2 lg:hidden">
            <a
              href={company.phoneHref}
              aria-label={`Call ${company.phoneDisplay}`}
              className="inline-flex size-12 items-center justify-center rounded-full border-2 border-[var(--g)]"
            >
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2" />
              </svg>
            </a>
            <PreviewMenu
              summary="Menu"
              summaryClass="da-btn da-btn-g cursor-pointer px-5"
              panelClass="absolute inset-x-0 top-full border-b border-[var(--line)] bg-[var(--w)] px-[max(18px,5vw)] pt-2 pb-6 shadow-[0_18px_30px_rgba(18,55,42,.14)]"
            >
              <nav aria-label="Menu">
                {nav.map((n) => (
                  <a key={n.label} href={n.href} className="serif block border-b border-[var(--line)] py-4 text-[26px] no-underline">
                    {n.label}
                  </a>
                ))}
                <a href={whatsappRates} target="_blank" rel="noopener noreferrer" className="da-btn da-btn-m mt-5 w-full">
                  Get today’s rates on WhatsApp
                </a>
              </nav>
            </PreviewMenu>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="da-dark relative overflow-hidden bg-[var(--g)] text-[var(--w)]">
          <div className="px-page grid items-end gap-x-12 gap-y-12 pt-[clamp(44px,6vw,96px)] lg:grid-cols-12">
            <div className="lg:col-span-7 lg:pb-[clamp(40px,5vw,80px)]">
              <p className="da-rise flex items-center gap-3 text-[15px] font-semibold tracking-[.14em] text-[var(--m)] uppercase">
                <span aria-hidden="true" className="h-px w-10 bg-[var(--m)]" />
                Since {company.since} · Nawada, Bihar
              </p>
              <h1 className="serif mt-6 text-[clamp(44px,5.8vw,86px)] leading-[.98]">
                <span className="da-rise block" style={d(".1s")}>
                  Grain from <em className="text-[var(--m)]">farmers.</em>
                </span>{" "}
                <span className="da-rise block" style={d(".25s")}>
                  Material for <em className="text-[var(--m)]">builders.</em>
                </span>
              </h1>
              <p lang="hi" className="da-rise mt-6 text-[clamp(24px,2.4vw,34px)] text-[#e9dcc0]" style={d(".4s")}>
                अनाज · खाद · निर्माण सामग्री
              </p>
              <p className="da-rise mt-5 max-w-[34em] text-[19px] text-[#dde6da]" style={d(".5s")}>
                Since {company.since} we have bought crops from farmers, and supplied grain, khad, cement and steel to
                traders, shops, building sites and families.
              </p>
              <div className="da-rise mt-9 flex flex-wrap items-center gap-x-7 gap-y-4" style={d(".6s")}>
                <a href={company.phoneHref} className="da-btn da-btn-m">
                  Call {company.phoneDisplay}
                </a>
                <a href="#products" className="da-link inline-flex min-h-12 items-center gap-2 font-semibold no-underline">
                  See what we supply <span className="arr">→</span>
                </a>
              </div>
            </div>
            <div className="mx-auto w-full max-w-[340px] sm:max-w-[420px] lg:col-span-5 lg:max-w-none">
              <div className="relative aspect-[5/6] overflow-hidden rounded-t-full bg-[var(--g2)]">
                <WheatField />
                <div aria-hidden="true" className="pointer-events-none absolute inset-3 rounded-t-full border border-[#f2a900]/45 border-b-0" />
              </div>
            </div>
          </div>
          <dl className="px-page grid grid-cols-2 border-t border-white/15 md:grid-cols-4">
            {[
              [String(company.since), "Trading since"],
              ["17", "Product lines"],
              ["3", "Divisions"],
              ["Nawada", "Taropur, Narhat, Bihar"],
            ].map(([big, label], i) => (
              <div
                key={label}
                className={`flex flex-col-reverse py-7 ${i % 2 ? "pl-6" : "pr-6"} md:px-0 ${i ? "md:border-l md:border-white/15 md:pl-8" : ""} ${i > 1 ? "border-t border-white/15 md:border-t-0" : ""}`}
              >
                <dt className="text-[16px] text-[#dde6da]">{label}</dt>
                <dd className="serif text-[clamp(34px,3.6vw,52px)] leading-none text-[var(--m)]">{big}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Products */}
        <section id="products" className="px-page scroll-mt-24 py-[clamp(64px,8vw,128px)]">
          <div className="grid gap-x-12 gap-y-6 lg:grid-cols-12 lg:items-end" data-reveal>
            <div className="lg:col-span-7">
              <p className="text-[15px] font-semibold tracking-[.14em] text-[var(--c)] uppercase">What we supply</p>
              <h2 className="serif mt-4 text-[clamp(38px,5vw,72px)] leading-[1]">Three trades under one roof.</h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-[var(--muted)]">
                Ask for one bag or a full truck. Tap any product to get today’s rate on WhatsApp.
              </p>
              <a href={whatsappRates} target="_blank" rel="noopener noreferrer" className="da-btn da-btn-g mt-5">
                Send us your list <span className="arr">→</span>
              </a>
            </div>
          </div>

          <ol className="mt-[clamp(40px,5vw,72px)] border-t border-[var(--line)]">
            {divisions.map((div, i) => {
              const copy = divisionCopy[div.id];
              return (
                <li key={div.id} className="da-row border-b border-[var(--line)]" data-reveal style={{ transitionDelay: `${i * 0.08}s` }}>
                  <div className="grid gap-x-10 gap-y-4 py-[clamp(28px,3.4vw,48px)] md:grid-cols-[64px_minmax(0,1fr)_minmax(0,1.5fr)] lg:grid-cols-[64px_minmax(0,.9fr)_minmax(0,1.1fr)_minmax(0,1.5fr)] md:px-2">
                    <span className="serif text-[20px] text-[var(--c)]">0{i + 1}</span>
                    <p lang="hi" className="text-[clamp(52px,5.6vw,84px)] leading-[1.1]">
                      {div.nameHi}
                    </p>
                    <div className="md:col-start-3 lg:col-start-auto">
                      <h3 className="serif text-[clamp(26px,2.4vw,34px)] leading-tight">{copy.title}</h3>
                      <p className="mt-2 text-[var(--muted)]">{copy.text}</p>
                    </div>
                    <ul className="flex flex-wrap content-start gap-2 md:col-span-2 md:col-start-2 lg:col-span-1 lg:col-start-auto">
                      {productsIn(div.id).map((p) => (
                        <li key={p.slug}>
                          <a
                            href={rate(p.nameEn)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="da-chip inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--w)] px-4 no-underline"
                          >
                            <span className="font-semibold">{p.nameEn}</span>
                            <span lang="hi" className="text-[var(--c)]">
                              {p.nameHi}
                            </span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      </main>
    </div>
  );
}
