import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PhotoSlot } from "@/components/site/PhotoSlot";
import { ShutterBoard } from "@/components/site/ShutterBoard";
import { SignTile } from "@/components/site/SignTile";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card, CardLink } from "@/components/ui/Card";
import { Checkbox } from "@/components/ui/Checkbox";
import { Field } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import { Table } from "@/components/ui/Table";
import { divisions, products } from "@/config/catalogue";
import { isDev } from "@/lib/env";
import { ChipDemo, LoadingDemo, MotionStatus, ShutterReplay } from "./demos";

export const metadata: Metadata = { title: "Components", robots: { index: false, follow: false } };

const units = [
  { value: "bags", label: "Bags" },
  { value: "tonne", label: "Tonne" },
  { value: "quintal", label: "Quintal" },
];

function Section({ title, children, alt }: { title: string; children: React.ReactNode; alt?: boolean }) {
  return (
    <section className={`px-page py-section ${alt ? "bg-sand" : ""}`} data-reveal>
      <h2 className="mb-6">{title}</h2>
      {children}
    </section>
  );
}

export default function ComponentsPage() {
  // Development only. A deployed build returns 404.
  if (!isDev) notFound();

  return (
    <main>
      <header className="on-dark bg-navy px-page py-section text-white">
        <p className="font-semibold text-gold">Development only</p>
        <h1 className="rise">Components</h1>
        <p className="rise mt-3 max-w-[38em] text-xl" style={{ "--d": ".15s" } as React.CSSProperties}>
          Every part with hover, focus, error, disabled and loading states. Use Tab to see focus rings.
        </p>
        <div className="mt-4">
          <MotionStatus />
        </div>
      </header>

      <Section title="Colours">
        <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-3">
          {[
            ["cream", "#fffaf0", "Page"],
            ["sand", "#f7ecd0", "Alternate section"],
            ["card", "#ffffff", "Cards"],
            ["line", "#e3d6b8", "Borders"],
            ["navy", "#16306b", "Main"],
            ["navy-deep", "#0f1f47", "Footer"],
            ["green", "#17693a", "Farm, success"],
            ["red", "#b92d1d", "Active step"],
            ["gold", "#f5b81c", "One main action"],
            ["ink", "#1a2233", "Text"],
            ["muted", "#4b566b", "Second text"],
          ].map(([name, hex, use]) => (
            <div key={name} className="overflow-hidden rounded-card border border-line bg-card">
              <div className="h-16" style={{ background: hex }} />
              <div className="p-3 text-[15px]">
                <b>{name}</b> {hex}
                <br />
                <span className="text-muted">{use}</span>
              </div>
            </div>
          ))}
        </div>
        <h3 className="mt-8 mb-3">Division colours</h3>
        <div className="grid grid-cols-3 gap-3">
          {divisions.map((d) => (
            <div key={d.id} className="rounded-card p-4" style={{ background: d.bg, color: d.ink }}>
              <span lang="hi" className="block text-4xl font-extrabold">
                {d.nameHi}
              </span>
              {d.nameEn}
            </div>
          ))}
        </div>
      </Section>

      <Section title="Type" alt>
        <h1>Heading one, h1</h1>
        <h2 className="mt-3">Heading two, h2</h2>
        <h3 className="mt-3">Heading three, h3</h3>
        <p className="mt-3 max-w-[38em]">Body text is 17px with 1.5 line height. Simple English, sentence case.</p>
        <p className="mt-2 text-[15px] text-muted">Smallest text is 15px.</p>
        <p lang="hi" className="mt-4 text-5xl font-extrabold">
          गेहूं मूंग सीमेंट डीएपी सरिया बिजली सामान
        </p>
        <p className="mt-1 text-[15px] text-muted">Baloo 2 with line height 1.45, so matras are not cut.</p>
      </Section>

      <Section title="Buttons">
        <div className="flex flex-wrap items-center gap-4">
          <Button>Primary</Button>
          <Button variant="cta">Main action (gold)</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="green">Green</Button>
          <Button disabled>Disabled</Button>
          <LoadingDemo />
          <ButtonLink href="#forms" variant="outline">
            Link as button
          </ButtonLink>
        </div>
        <div className="on-dark mt-6 flex flex-wrap items-center gap-4 rounded-card bg-navy p-5">
          <Button variant="cta">Gold on navy</Button>
          <Button variant="outline-light">Outline on navy</Button>
          <Button variant="white">White</Button>
        </div>
      </Section>

      <Section title="Form fields" alt>
        <form id="forms" className="grid max-w-3xl gap-5 sm:grid-cols-2" action="#">
          <Field label="Full name" name="demo-name" autoComplete="name" />
          <Field label="Phone number" name="demo-phone" type="tel" hint="10 digits. We call from +91 84341 09055." />
          <Field
            label="Phone number"
            name="demo-phone-bad"
            type="tel"
            defaultValue="98765"
            error="Enter a 10 digit phone number, for example 98765 43210."
          />
          <Field label="GSTIN" name="demo-gst" disabled defaultValue="Not needed for home" />
          <Select label="Sold in" name="demo-unit" options={units} placeholder="Choose a unit" />
          <Select label="Sold in" name="demo-unit-bad" options={units} placeholder="Choose a unit" error="Choose how you want it." />
          <Field label="What do you need?" name="demo-note" multiline className="sm:col-span-2" />
          <div className="sm:col-span-2">
            <Checkbox label="Send me rates on WhatsApp" name="demo-wa" />
            <Checkbox label="I agree to be called back" name="demo-agree" error="Tick this so we can call you." />
            <Checkbox label="Disabled choice" name="demo-off" disabled />
          </div>
        </form>
      </Section>

      <Section title="Cards and chips">
        <div className="grid gap-5 sm:grid-cols-3">
          <Card>
            <h3>Plain card</h3>
            <p className="mt-2 text-muted">White, 1px border, 8px radius.</p>
          </Card>
          <CardLink href="#forms">
            <h3>Card that is a link</h3>
            <p className="mt-2 text-muted">Lifts 4px on hover.</p>
          </CardLink>
          <Card className="bg-notice-bg">
            <h3>Notice</h3>
            <p className="mt-2">Ink on light yellow.</p>
          </Card>
        </div>
        <div className="mt-6">
          <ChipDemo />
        </div>
      </Section>

      <Section title="Table" alt>
        <Table caption="Do I need an account?" showCaption minWidth={560}>
          <thead>
            <tr>
              <th scope="col">What you want to do</th>
              <th scope="col">Without account</th>
              <th scope="col">With account</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">See products and rates</th>
              <td>Yes</td>
              <td>Yes</td>
            </tr>
            <tr>
              <th scope="row">Repeat an old list</th>
              <td>No</td>
              <td>One tap</td>
            </tr>
          </tbody>
        </Table>
      </Section>

      <Section title="Sign tiles and shutter board">
        <ShutterReplay>
          <ShutterBoard label="Products" className="max-w-2xl">
            <div className="col-span-4">
              <SignTile hi="गेहूं" en="Wheat" bg="#f5b81c" ink="#1a2233" aspect="16 / 8.4" hiSize="min(78px, 22cqi)" />
            </div>
            <div className="col-span-2">
              <SignTile hi="मसूर" en="Masoor" bg="#b92d1d" ink="#fff" aspect="8 / 8.6" />
            </div>
            <div className="col-span-2">
              <SignTile hi="यूरिया" en="Urea" bg="#17699c" ink="#fff" />
            </div>
            <div className="col-span-2">
              <SignTile hi="सीमेंट" en="Cement" bg="#39445a" ink="#fff" />
            </div>
            <div className="col-span-2">
              <SignTile hi="मूंग" en="Moong" bg="#3f6f1d" ink="#fff" />
            </div>
          </ShutterBoard>
        </ShutterReplay>
        <h3 className="mt-8 mb-3">All 17 products, as links</h3>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3">
          {products.map((p) => (
            <SignTile key={p.slug} hi={p.nameHi} en={p.nameEn} bg={p.tileBg} ink={p.tileInk} href="#forms" />
          ))}
        </div>
      </Section>

      <Section title="Photo slot" alt>
        <div className="max-w-md">
          <PhotoSlot label="The owner and team at the store" />
        </div>
        <p className="mt-3 text-muted">Shown only in development. On the live site this place is not built at all.</p>
      </Section>
    </main>
  );
}
