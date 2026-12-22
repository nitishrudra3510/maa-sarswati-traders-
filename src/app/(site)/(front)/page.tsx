import type { CSSProperties, ReactNode } from "react";
import { NavLink } from "@/components/site/NavLink";
import { PhotoSlot, showPhotoSlots } from "@/components/site/PhotoSlot";
import { ShutterBoard } from "@/components/site/ShutterBoard";
import { SignTile } from "@/components/site/SignTile";
import { showUnconfirmed, Unconfirmed } from "@/components/site/Unconfirmed";
import { buttonClass, type ButtonVariant } from "@/components/ui/Button";
import { Table } from "@/components/ui/Table";
import { divisions, products, productsIn, type DivisionId } from "@/config/catalogue";
import { company } from "@/config/company";
import { canShow } from "@/config/menu";
import { cn } from "@/lib/cn";
import { DivisionPanels, type Panel } from "@/features/front/DivisionPanels";
import { FarmToSite, type Stop } from "@/features/front/FarmToSite";
import { WhoAreYou, type Role } from "@/features/front/WhoAreYou";

/**
 * A button to a page from the design. If that page is not built yet, show a working
 * fallback (call or WhatsApp) instead of a dead link.
 */
function Action({
  href,
  label,
  variant,
  fallback,
}: {
  href: string;
  label: string;
  variant: ButtonVariant;
  fallback: "call" | "whatsapp" | "what";
}) {
  if (canShow(href)) {
    return (
      <NavLink href={href} className={buttonClass(variant)}>
        {label}
      </NavLink>
    );
  }
  const f = {
    call: { href: company.phoneHref, label: `Call ${company.phoneDisplay}`, ext: false },
    whatsapp: { href: company.whatsappHref, label: "WhatsApp us", ext: true },
    what: { href: "#what", label: "See what we supply", ext: false },
  }[fallback];
  return (
    <a href={f.href} className={buttonClass(variant)} {...(f.ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {f.label}
    </a>
  );
}

function Check({ children }: { children: ReactNode }) {
  return (
    <li className="flex gap-2.5">
      <span aria-hidden="true" className="font-bold text-green">
        ✓
      </span>
      <span>{children}</span>
    </li>
  );
}

const tile = (slug: string) => products.find((p) => p.slug === slug)!;

// Hero board: same tiles, order and spans as the design.
const heroTiles: Array<{ slug: string; span: string; aspect: string; size: string }> = [
  { slug: "wheat", span: "col-span-4", aspect: "16 / 8.4", size: "min(78px, 22cqi)" },
  { slug: "masoor", span: "col-span-2", aspect: "8 / 8.6", size: "min(40px, 24cqi)" },
  { slug: "urea", span: "col-span-2", aspect: "8 / 7", size: "min(38px, 22cqi)" },
  { slug: "cement", span: "col-span-2", aspect: "8 / 7", size: "min(38px, 22cqi)" },
  { slug: "moong", span: "col-span-2", aspect: "8 / 7", size: "min(38px, 24cqi)" },
  { slug: "tmt", span: "col-span-3", aspect: "12 / 7.2", size: "min(50px, 22cqi)" },
  { slug: "dap", span: "col-span-3", aspect: "12 / 7.2", size: "min(44px, 20cqi)" },
];

const stops: Stop[] = [
  {
    title: "We buy",
    text: (
      <>
        Farmers and suppliers bring grain and pulses. <Unconfirmed>The rate is agreed before unloading.</Unconfirmed>
      </>
    ),
  },
  {
    title: "We check and weigh",
    text: <Unconfirmed>Moisture, cleaning and weight are checked with the seller.</Unconfirmed>,
  },
  { title: "We store", text: "Grain, khad, cement and steel are kept at our Nawada godown." },
  { title: "We supply", text: "Traders, shops, builders, farmers and families get what they ordered." },
];

const panelText: Record<DivisionId, string> = {
  agri: "Bought from farmers and suppliers. Sold in trading lots, or by the bag to families.",
  fert: "For farmers before each season, and for khad shops that need regular stock.",
  build: "From one bag for a repair to a truck for a full site.",
};

const panels: Panel[] = divisions.map((d) => ({
  id: d.id,
  hi: d.nameHi,
  en: d.nameEn,
  text: panelText[d.id],
  chips: productsIn(d.id).map((p) => p.nameEn),
  href: `/products/${d.slug}`,
  bg: d.bg,
  ink: d.ink,
}));

const roleActions = (kind: string, lookHref: string) => (
  <>
    <Action href="/signup" label={`Create a ${kind} account`} variant="cta" fallback="call" />
    <Action href={lookHref} label="Look around first" variant="outline" fallback="whatsapp" />
  </>
);

const roles: Role[] = [
  {
    title: "I run a business",
    sub: "Traders, mills, shops and contractors",
    heading: "With an account you can",
    points: ["Bulk quotations in writing", "Bills with your GSTIN", "Staff can order from one account", "Track every truck"],
    actions: roleActions("business", "/business"),
  },
  {
    title: "I buy for home",
    sub: "Families and people building a house",
    heading: "With an account you can",
    points: ["Save your ration or house list", "Order again in one tap", "See rates before you travel", "Ask for delivery to your village"],
    actions: roleActions("home", "/home-and-farm"),
  },
  {
    title: "I am a farmer",
    sub: "Buy seeds and khad, sell your crop",
    heading: "With an account you can",
    points: ["Offer your crop with photos", "Follow buying rates", "Reminders for sowing season", "See weight and payment records"],
    actions: roleActions("farmer", "/sell-your-crop"),
  },
  {
    title: "I want to work with you",
    sub: "Dealers, suppliers and transporters",
    heading: "With an account you can",
    points: ["Apply for dealer rates", "Share licences safely", "One monthly statement", "A named person to call"],
    actions: (
      <>
        <Action href="/signup" label="Apply for a partner account" variant="cta" fallback="call" />
        <Action href="/become-a-dealer" label="Look around first" variant="outline" fallback="whatsapp" />
      </>
    ),
  },
];

const accountRows: Array<[string, string, string]> = [
  ["See products and rates", "Yes", "Yes"],
  ["Send a list or ask for a quote", "Yes", "Yes, with details already filled"],
  ["Accept a quotation online", "By phone", "Yes"],
  ["Track orders and trucks", "With a reference number", "All orders in one place"],
  ["Repeat an old list", "No", "One tap"],
  ["Bills and payment record", "Ask us", "Download any time"],
];

const faqs: Array<{ q: string; a: ReactNode; unconfirmed?: boolean }> = [
  { q: "Is the account free?", a: "Yes. [CONFIRM]", unconfirmed: true },
  { q: "What do I need to sign up?", a: "A phone number. Businesses can add a GSTIN. Dealers also share a shop or licence paper." },
  {
    q: "How long does approval take?",
    a: "Home and farmer accounts open at once. Business and dealer accounts are checked within [TIME].",
    unconfirmed: true,
  },
  { q: "Who can see my details?", a: "Only our team, for orders and delivery. You can ask us to delete your account." },
];

const section = "px-page py-section";

export default function FrontPage() {
  const numbers = [
    { big: String(company.since), title: "Trading since", text: "Started in Nawada, Bihar.", ok: true },
    { big: String(products.length), title: "Product lines", text: "Across three divisions.", ok: true },
    { big: "1,200+", title: "Farmer accounts", text: "[CONFIRM THIS NUMBER BEFORE LAUNCH]", ok: false },
    { big: "100", title: "Business partners", text: "[CONFIRM THIS NUMBER BEFORE LAUNCH]", ok: false },
  ].filter((n) => n.ok || showUnconfirmed);

  return (
    <main id="main">
      {/* Hero */}
      <section className={cn(section, "on-dark bg-navy pt-[clamp(28px,3.4vw,52px)] text-white")}>
        <div className="flex flex-wrap items-center gap-x-14 gap-y-9">
          <div className="flex flex-[1_1_320px] flex-col gap-[22px]">
            <h1 className="text-front-h1">
              <span className="rise block">Grain from farmers.</span>{" "}
              <span className="rise block" style={{ "--d": ".15s" } as CSSProperties}>
                Material for builders.
              </span>{" "}
              <span className="rise block" style={{ "--d": ".3s" } as CSSProperties}>
                One company in Nawada.
              </span>
            </h1>
            <p className="rise max-w-[38em] text-[clamp(19px,1.6vw,21px)]" style={{ "--d": ".45s" } as CSSProperties}>
              Since 2012 we have bought crops from farmers, and supplied grain, khad, cement and steel to traders, shops,
              building sites and families.
            </p>
            <div className="rise flex flex-wrap gap-4" style={{ "--d": ".6s" } as CSSProperties}>
              <Action href="/signup" label="Create account" variant="cta" fallback="call" />
              <Action href="/business" label="Continue without account" variant="outline-light" fallback="what" />
            </div>
          </div>
          <ShutterBoard label="Some of what we sell" className="flex-[1_1_320px]">
            {heroTiles.map((t) => {
              const p = tile(t.slug);
              return (
                <div key={t.slug} className={t.span}>
                  <SignTile hi={p.nameHi} en={p.nameEn} bg={p.tileBg} ink={p.tileInk} aspect={t.aspect} hiSize={t.size} className="h-full" />
                </div>
              );
            })}
          </ShutterBoard>
        </div>
      </section>

      {/* Farm to site */}
      <section id="work" aria-labelledby="work-h" className="scroll-mt-20 overflow-hidden bg-sand" data-reveal>
        <FarmToSite stops={stops} />
      </section>

      {/* Divisions */}
      <section id="what" className={cn(section, "scroll-mt-20")} data-reveal>
        <h2 className="text-big-h2 mb-7">Three kinds of goods, one phone number</h2>
        <DivisionPanels panels={panels} />
      </section>

      {/* Numbers: only confirmed ones on the live site */}
      <section className={cn(section, "on-dark bg-navy text-white")} data-reveal>
        <h2 className="mb-[34px]">The company in numbers</h2>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,220px),1fr))] gap-x-7 gap-y-[34px]">
          {numbers.map((n) => (
            <div key={n.title} className="border-t border-white/40 pt-4">
              <p className="text-[clamp(48px,6.4vw,88px)] leading-none font-extrabold text-gold">{n.big}</p>
              <p className="mt-2 text-xl font-semibold">{n.title}</p>
              <p>{n.ok ? n.text : <Unconfirmed>{n.text}</Unconfirmed>}</p>
            </div>
          ))}
        </div>
        <Unconfirmed as="p">
          <span className="mt-[34px] block text-xl">Buyers in Haryana, West Bengal, Karnataka and other states. [CONFIRM]</span>
        </Unconfirmed>
      </section>

      {/* Who you are */}
      <section id="who" className={cn(section, "scroll-mt-20 bg-sand")} data-reveal>
        <h2 className="text-big-h2 mb-7">Tell us who you are</h2>
        <WhoAreYou roles={roles} />
      </section>

      {/* Account table */}
      <section className={section} data-reveal>
        <h2 className="mb-[26px]">Do I need an account?</h2>
        <Table caption="Do I need an account?" minWidth={560}>
          <thead>
            <tr>
              <th scope="col" className="w-[38%]">
                What you want to do
              </th>
              <th scope="col" className="w-[28%]">
                Without account
              </th>
              <th scope="col" className="w-[34%]">
                With account
              </th>
            </tr>
          </thead>
          <tbody>
            {accountRows.map(([what, without, withAcc]) => (
              <tr key={what}>
                <th scope="row">{what}</th>
                <td>{without}</td>
                <td>{withAcc}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </section>

      {/* Quality checks: every line is still "please confirm" in 05-company-info.md, so dev only */}
      {showUnconfirmed && (
        <section className={cn(section, "bg-sand")} data-reveal>
          <div className="mb-[26px] flex flex-wrap items-center justify-between gap-4">
            <h2>
              What we check before goods leave <Unconfirmed>[CONFIRM ALL CHECKS]</Unconfirmed>
            </h2>
            {canShow("/quality") && (
              <NavLink href="/quality" className={buttonClass("outline")}>
                Quality
              </NavLink>
            )}
          </div>
          <div className="-mr-[18px] flex snap-x snap-mandatory gap-3.5 overflow-x-auto pr-[18px] pb-2 min-[700px]:mr-0 min-[700px]:grid min-[700px]:grid-cols-[repeat(auto-fit,minmax(280px,1fr))] min-[700px]:gap-5 min-[700px]:overflow-visible min-[700px]:pr-0">
            {[
              ["Grain and pulses", ["Moisture is measured", "Stones, dust and broken grain are checked", "Weight is checked before loading"]],
              ["Fertilizers", ["Sealed bags only", "Label and batch are checked", "Stored dry and off the floor"]],
              [
                "Construction materials",
                ["Brand, grade and size are matched to the order", "Cement bags are checked for date and moisture", "Steel is counted and weighed"],
              ],
            ].map(([title, items]) => (
              <div key={title as string} className="flex flex-[0_0_78%] snap-start flex-col gap-3 rounded-card border border-line bg-card p-5">
                <h3>{title as string}</h3>
                <ul className="flex flex-col gap-2">
                  {(items as string[]).map((i) => (
                    <Check key={i}>{i}</Check>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Meet us */}
      <section className={section} data-reveal>
        <h2 className="mb-[26px]">Come and meet us</h2>
        <div className="flex flex-wrap items-center gap-x-14 gap-y-9">
          {showPhotoSlots && (
            <div className="flex-[1_1_320px]">
              <PhotoSlot label="The owner and team at the store" />
            </div>
          )}
          <div className="flex flex-[1_1_320px] flex-col gap-3.5">
            <h3 className="text-[28px]">{company.owner}, owner</h3>
            <Unconfirmed as="p">
              <span className="text-xl">[TWO LINES IN HIS OWN WORDS ABOUT WHY HE STARTED IN 2012]</span>
            </Unconfirmed>
            <p>
              {company.place}
              <br />
              <a href={company.phoneHref}>{company.phoneDisplay}</a>
            </p>
            <div className="flex flex-wrap gap-4">
              <Action href="/about" label="About us" variant="outline" fallback="call" />
              <Action href="/contact" label="Directions" variant="outline" fallback="whatsapp" />
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className={cn(section, "bg-sand")} data-reveal>
        <h2 className="mb-[26px]">Before you join</h2>
        <div>
          {faqs
            .filter((f) => !f.unconfirmed || showUnconfirmed)
            .map((f) => (
              <details key={f.q} className="group border-t border-line last:border-b">
                <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 py-4 text-[19px] font-semibold [&::-webkit-details-marker]:hidden">
                  <span aria-hidden="true" className="inline-block text-[15px] transition-transform group-open:rotate-90">
                    ▶
                  </span>
                  {f.q}
                </summary>
                <p className="max-w-[44em] pb-[18px] pl-7">{f.unconfirmed ? <Unconfirmed>{f.a}</Unconfirmed> : f.a}</p>
              </details>
            ))}
        </div>
      </section>

      {/* Call to action */}
      <section className={cn(section, "bg-gold text-ink")} data-reveal>
        <div className="flex flex-wrap items-center justify-between gap-6">
          <h2 className="flex-[1_1_340px] text-[clamp(32px,4.4vw,62px)]">Start with one list. We will call you back.</h2>
          <div className="flex flex-wrap gap-4">
            <Action href="/signup" label="Create account" variant="primary" fallback="call" />
            <Action href="/business" label="Continue without account" variant="outline" fallback="whatsapp" />
          </div>
        </div>
      </section>
    </main>
  );
}
