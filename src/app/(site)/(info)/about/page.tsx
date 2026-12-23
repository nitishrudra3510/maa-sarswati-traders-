import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { company } from "@/config/company";
import { divisions } from "@/config/catalogue";
import { InfoPage, Section } from "@/components/site/InfoPage";
import { getContact } from "@/features/settings/queries";

export const metadata: Metadata = {
  title: "About us",
  description: "Maa Sarswati Pvt. Ltd. trades grain and pulses, fertilizers and construction materials from Nawada, Bihar, since 2012.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const c = await getContact();
  return (
    <InfoPage title="About us" intro={`${company.name}, ${company.tagline.toLowerCase().replace(/\.$/, "")}.`}>
      <Section id="who" title="Who we are">
        <p>
          {company.name} is a trading company in {c.place ?? "Nawada, Bihar"}. We have traded since {company.since}. {company.owner} runs the company.
        </p>
        <p>We supply grain and pulses, fertilizers and construction materials to shops, mills, contractors, farmers and families.</p>
      </Section>

      <Section id="what" title="What we trade">
        <ul>
          {divisions.map((d) => (
            <li key={d.id}>
              {d.nameEn} <span lang="hi">({d.nameHi})</span>
            </li>
          ))}
        </ul>
        <p><Link href="/products">See all products</Link></p>
      </Section>

      <Section id="how" title="How we work">
        <p>This website is a catalogue. You choose products, send a list, and we call you with today’s rate. Nothing is paid on the website.</p>
        <p>Farmers who want to sell a crop can read how it works on the <Link href="/#sell-your-crop">front page</Link>.</p>
      </Section>

      <figure className="mt-10 max-w-[44em]">
        <div className="relative aspect-[1994/789] w-full overflow-hidden rounded-[22px]">
          <Image src="/photos/shop-front.jpg" alt="Our shop front in Taropur, with the Hindi name Maa Sarswati Traders painted on the wall" fill sizes="(min-width: 1024px) 704px, 100vw" quality={75} className="object-cover" />
        </div>
        <figcaption className="mt-3 text-[16px] text-muted">Our shop in Taropur, Nawada</figcaption>
      </figure>

      <p className="mt-10">
        <Link href="/contact" className="btn btn-marigold">Contact us</Link>
      </p>
    </InfoPage>
  );
}
