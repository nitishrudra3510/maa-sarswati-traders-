import type { Metadata } from "next";
import { Archivo, IBM_Plex_Sans_Devanagari } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { productBySlug } from "@/config/catalogue";
import { company, nav, whatsappRates } from "@/features/directions/content";
import { PreviewMenu } from "@/features/directions/PreviewMenu";
import { ProductGrid } from "./ProductGrid";
import "./industrial.css";

export const metadata: Metadata = { title: "Direction B: Industrial", robots: { index: false, follow: false } };

const archivo = Archivo({ subsets: ["latin"], weight: "variable", axes: ["wdth"], variable: "--font-archivo", display: "swap" });
const plex = IBM_Plex_Sans_Devanagari({
  subsets: ["devanagari", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex",
  display: "swap",
});

const d = (s: string) => ({ "--d": s }) as CSSProperties;

type Block = { slug: string; span: string; tone: "orange" | "navy" | "steel" | "white" | "rebar"; delay: number; tall?: boolean };

// Rows top to bottom. Bottom row lands first, like loading a truck.
const STACK: Block[][] = [
  [
    { slug: "wheat", span: "col-span-3", tone: "orange", delay: 0.95 },
    { slug: "rice", span: "col-span-3", tone: "white", delay: 1.05 },
  ],
  [
    { slug: "urea", span: "col-span-2", tone: "steel", delay: 0.55 },
    { slug: "dap", span: "col-span-2", tone: "navy", delay: 0.65 },
    { slug: "moong", span: "col-span-2", tone: "steel", delay: 0.75 },
  ],
  [
    { slug: "cement", span: "col-span-4", tone: "navy", delay: 0.2, tall: true },
    { slug: "tmt", span: "col-span-2", tone: "rebar", delay: 0.32, tall: true },
  ],
];

const tones: Record<Block["tone"], string> = {
  orange: "bg-[var(--o)] text-[var(--n)]",
  navy: "bg-[var(--n)] text-white",
  steel: "bg-[var(--st)] text-[var(--n)]",
  white: "bg-white text-[var(--n)] border-2 border-[var(--n)]",
  rebar: "bg-[var(--st)] text-[var(--n)] [background-image:repeating-linear-gradient(-45deg,transparent_0_10px,#cfd6e0_10px_14px)]",
};

const tag = { agri: "Grain", fert: "Khad", build: "Build" } as const;

function LoadStack() {
  return (
    <div aria-hidden="true" className="w-full">
      <div className="grid grid-cols-6 gap-1.5">
        {STACK.flat().map((b) => {
          const p = productBySlug(b.slug)!;
          return (
            <div
              key={b.slug}
              className={`db-block ${b.span} ${tones[b.tone]} flex flex-col justify-between p-3 sm:p-4 ${b.tall ? "min-h-[clamp(108px,12vw,150px)]" : "min-h-[clamp(92px,10vw,124px)]"}`}
              style={{ "--bd": `${b.delay}s` } as CSSProperties}
            >
              <span className="label text-[14px] opacity-80 sm:text-[15px]">{tag[p.division]}</span>
              <span>
                <span lang="hi" className="block text-[clamp(22px,2.6vw,36px)] leading-[1.25] font-bold">
                  {p.nameHi}
                </span>
                <span className="block text-[15px] leading-tight font-semibold">{p.nameEn}</span>
              </span>
            </div>
          );
        })}
      </div>
      <div className="db-base db-dark mt-1.5 flex items-center justify-between gap-3 bg-[var(--n)] px-4 py-3 text-white">
        <span className="label text-[14px] sm:text-[15px]">Loading for traders, shops, sites and farms</span>
        <span className="size-3 flex-none bg-[var(--o)]" />
      </div>
    </div>
  );
}

export default function DesignB() {
  return (
    <div className={`db ${archivo.variable} ${plex.variable} min-h-screen`}>
      <p className="px-page bg-[var(--st)] py-2 text-[15px]">
        Preview, direction B: <b>Industrial</b>.{" "}
        <Link href="/dev/design-a" className="font-semibold underline">
          See direction A
        </Link>
      </p>

      {/* Header */}
      <header className="db-dark sticky top-0 z-40 bg-[var(--n)] text-white">
        <div className="flex h-16 items-stretch lg:h-[76px]">
          <Link href="/dev/design-b" className="flex min-w-0 flex-1 items-center gap-3 pl-[max(18px,5vw)] no-underline lg:flex-none lg:pr-10">
            <span className="flex size-11 flex-none items-center justify-center bg-white lg:size-12">
              <Image src="/logo.jpg" alt="" width={44} height={44} className="size-10 object-cover lg:size-11" />
            </span>
            <span className="min-w-0 leading-tight">
              <span className="wide block truncate text-[18px] tracking-[.01em] uppercase lg:text-[20px]">Maa Sarswati</span>
              <span className="block text-[14px] text-[#aab6c8] lg:text-[15px]">Pvt. Ltd. · Nawada, Bihar</span>
            </span>
          </Link>
          <nav aria-label="Main" className="db-nav hidden flex-1 lg:flex">
            {nav.map((n) => (
              <a key={n.label} href={n.href} className="border-l border-white/15">
                {n.label}
              </a>
            ))}
            <span className="flex-1 border-l border-white/15" />
          </nav>
          <a href={company.phoneHref} className="db-btn db-btn-o hidden h-full px-8 lg:inline-flex">
            Call {company.phoneDisplay}
          </a>
          <a
            href={company.phoneHref}
            aria-label={`Call ${company.phoneDisplay}`}
            className="flex w-16 flex-none items-center justify-center bg-[var(--o)] text-[var(--n)] lg:hidden"
          >
            <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              <path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2" />
            </svg>
          </a>
          <PreviewMenu
            className="flex lg:hidden"
            summary={
              <>
                <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                  <path d="M4 7h16M4 12h16M4 17h16" />
                </svg>
                <span className="sr-only">Menu</span>
              </>
            }
            summaryClass="flex w-16 cursor-pointer items-center justify-center border-l border-white/15"
            panelClass="absolute inset-x-0 top-full border-t border-white/15 bg-[var(--n)] pb-6"
          >
            <nav aria-label="Menu">
              {nav.map((n, i) => (
                <a key={n.label} href={n.href} className="flex items-center justify-between border-b border-white/15 px-[max(18px,5vw)] py-4 text-[20px] font-semibold no-underline">
                  {n.label}
                  <span className="label text-[#aab6c8]">0{i + 1}</span>
                </a>
              ))}
              <div className="px-[max(18px,5vw)] pt-5">
                <a href={whatsappRates} target="_blank" rel="noopener noreferrer" className="db-btn db-btn-o w-full">
                  Get today’s rates on WhatsApp
                </a>
              </div>
            </nav>
          </PreviewMenu>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="db-grid-bg border-b border-[var(--rule)]">
          <div className="px-page grid items-center gap-x-10 gap-y-12 py-[clamp(40px,6vw,96px)] lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="db-rise label flex items-center gap-3">
                <span aria-hidden="true" className="size-3 bg-[var(--o)]" />
                Est. {company.since} — Nawada, Bihar
              </p>
              <h1 className="wide mt-6 text-[clamp(42px,6.4vw,96px)] leading-[.94]">
                <span className="db-rise block" style={d(".08s")}>
                  Grain from farmers.
                </span>{" "}
                <span className="db-rise block" style={d(".18s")}>
                  Material for <span className="text-[var(--o)]">builders.</span>
                </span>
              </h1>
              <p lang="hi" className="db-rise mt-6 text-[clamp(22px,2.2vw,30px)] font-semibold" style={d(".3s")}>
                अनाज <span className="text-[var(--muted)]">/</span> खाद <span className="text-[var(--muted)]">/</span> निर्माण सामग्री
              </p>
              <p className="db-rise mt-4 max-w-[34em] text-[var(--muted)]" style={d(".38s")}>
                Since {company.since} we have bought crops from farmers, and supplied grain, khad, cement and steel to
                traders, shops, building sites and families.
              </p>
              <div className="db-rise mt-8 flex flex-wrap gap-3" style={d(".46s")}>
                <a href={company.phoneHref} className="db-btn db-btn-o">
                  Call {company.phoneDisplay}
                </a>
                <a href="#products" className="db-btn db-btn-line">
                  Product list <span className="arr">→</span>
                </a>
              </div>
            </div>
            <div className="lg:col-span-5">
              <LoadStack />
            </div>
          </div>
        </section>

        {/* Facts */}
        <dl className="db-dark grid grid-cols-2 bg-[var(--n)] text-white md:grid-cols-4">
          {[
            [String(company.since), "Trading since"],
            ["17", "Product lines"],
            ["03", "Divisions"],
            ["Nawada", "Bihar, India"],
          ].map(([big, label], i) => (
            <div
              key={label}
              className={`flex flex-col-reverse gap-2 py-7 pl-[max(18px,5vw)] ${i % 2 ? "border-l border-white/15" : ""} ${i > 1 ? "border-t border-white/15 md:border-t-0" : ""} ${i === 2 ? "md:border-l" : ""} md:pl-[max(18px,2.4vw)] md:first:pl-[max(18px,5vw)]`}
            >
              <dt className="label text-[#aab6c8]">{label}</dt>
              <dd className="wide text-[clamp(30px,3.4vw,48px)] leading-none">{big}</dd>
            </div>
          ))}
        </dl>

        {/* Products */}
        <section id="products" className="px-page scroll-mt-20 bg-[var(--st)] py-[clamp(56px,7vw,112px)]">
          <div className="grid gap-x-10 gap-y-6 lg:grid-cols-12 lg:items-end" data-reveal>
            <div className="lg:col-span-7">
              <p className="label flex items-center gap-3">
                <span aria-hidden="true" className="size-3 bg-[var(--o)]" />
                Products
              </p>
              <h2 className="wide mt-4 text-[clamp(32px,4.2vw,60px)] leading-[.98]">
                Everything for the field, the shop and the site.
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-[var(--muted)]">
                17 product lines in three divisions. Tap a product to get today’s rate on WhatsApp.
              </p>
              <a href={whatsappRates} target="_blank" rel="noopener noreferrer" className="db-btn db-btn-n mt-5">
                Get today’s rates <span className="arr">→</span>
              </a>
            </div>
          </div>
          <div className="mt-10" data-reveal>
            <ProductGrid />
          </div>
        </section>
      </main>
    </div>
  );
}
