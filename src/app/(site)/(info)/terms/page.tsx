import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage, Section } from "@/components/site/InfoPage";
import { company } from "@/config/company";

export const metadata: Metadata = {
  title: "Terms of use",
  description: "The rules for using the Maa Sarswati Pvt. Ltd. website.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <InfoPage title="Terms of use" intro="Simple rules for using this website. Last updated 23 December 2026.">
      <Section id="what" title="What this website is">
        <p>This website belongs to {company.name}. It is a catalogue. You can see our products and send us a request for a quote. You cannot buy or pay on the website.</p>
      </Section>

      <Section id="quotes" title="Quotes, rates and stock">
        <p>A quote request is not an order. We tell you the rate by phone, and the rate can change from day to day. A product on this website may not be in stock. A sale is made only when we and you agree on the rate, the quantity and the delivery.</p>
        <p>Product names, pictures and descriptions are for guidance. Please check details with us before you buy.</p>
      </Section>

      <Section id="accounts" title="Your account">
        <p>Give true details. Keep your password private, and tell us if someone else may have used your account. You may close your account by contacting us.</p>
      </Section>

      <Section id="use" title="Using the website properly">
        <ul>
          <li>Do not send false or harmful requests, or send requests for other people without their knowledge.</li>
          <li>Do not try to break into the website, overload it, or collect its data with automatic tools.</li>
        </ul>
        <p>We may refuse a request or close an account that breaks these rules.</p>
      </Section>

      <Section id="liability" title="Our responsibility">
        <p>We try to keep this website correct and working, but we cannot promise it will always be available or free of mistakes. Any dispute is decided under the laws of India.</p>
      </Section>

      <Section id="more" title="More">
        <p>How we handle your details is explained in our <Link href="/privacy">privacy page</Link>. We may change these terms. The date at the top shows the latest version.</p>
      </Section>
    </InfoPage>
  );
}
