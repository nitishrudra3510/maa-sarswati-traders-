import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage, Section } from "@/components/site/InfoPage";
import { getContact } from "@/features/settings/queries";
import { waLink } from "@/features/settings/contact";

export const metadata: Metadata = {
  title: "Contact us",
  description: "Call, WhatsApp, email or visit Maa Sarswati Pvt. Ltd. in Nawada, Bihar.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const c = await getContact();
  const wa = waLink(c, "Hello, I would like to ask about your products.");
  const directions = c.place ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.place)}` : null;
  return (
    <InfoPage title="Contact us" intro="The quickest way to reach us is a call. For a rate, send a quote request and we call you.">
      <div className="flex flex-wrap gap-3">
        {c.phoneHref && <a href={c.phoneHref} className="btn btn-marigold">Call {c.phoneDisplay}</a>}
        {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-ghost-dark">WhatsApp<span className="sr-only"> (opens in a new tab)</span></a>}
        <Link href="/quote" className="btn btn-ghost-dark">Get a quote</Link>
      </div>

      <div className="mt-10">
        {(c.place || c.timings) && (
          <Section id="visit" title="Visit our shop">
            {c.place && <address className="not-italic">{c.place}{c.pin ? ` ${c.pin}` : ""}</address>}
            {c.timings && <p>{c.timings}</p>}
            {directions && <p><a href={directions} target="_blank" rel="noopener noreferrer">Get directions<span className="sr-only"> (opens Google Maps)</span></a></p>}
          </Section>
        )}
        {(c.phoneHref || c.email) && (
          <Section id="reach" title="Phone and email">
            {c.phoneHref && <p>Phone: <a href={c.phoneHref}>{c.phoneDisplay}</a></p>}
            {c.email && <p>Email: <a href={`mailto:${c.email}`} className="[overflow-wrap:anywhere]">{c.email}</a></p>}
          </Section>
        )}
        {(c.gstin || c.fssai) && (
          <Section id="ids" title="Business details">
            {c.gstin && <p>GSTIN: {c.gstin}</p>}
            {c.fssai && <p>FSSAI: {c.fssai}</p>}
          </Section>
        )}
      </div>
    </InfoPage>
  );
}
