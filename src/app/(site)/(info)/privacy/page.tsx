import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage, Section } from "@/components/site/InfoPage";
import { getContact } from "@/features/settings/queries";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What Maa Sarswati Pvt. Ltd. keeps when you use this website, and why.",
  alternates: { canonical: "/privacy" },
};

export default async function PrivacyPage() {
  const c = await getContact();
  return (
    <InfoPage title="Privacy" intro="What this website keeps about you, why, and how to ask us to change or remove it. Last updated 23 December 2026.">
      <Section id="visitor" title="If you only look around">
        <p>You can browse products without an account. We do not use advertising or tracking tools on this website. Your product list and the quote form you are typing are kept in your own browser (local storage) so a refresh does not lose them. They are not sent to us until you press Send.</p>
      </Section>

      <Section id="quote" title="If you send a quote request">
        <p>We save what you type: your name, mobile number, email (if you give it), business name (if you give it), city and state, the date you need the goods, your note, and the products and quantities. We use it to call you with a rate and to deal with your request. Our staff can see it. If you were logged in, the request is also linked to your account so you can see it under My account.</p>
      </Section>

      <Section id="account" title="If you create an account">
        <p>We save your email and password (the password is stored in a protected form that we cannot read), your name, mobile number, account type, business name (if any), village or city, district, state, PIN code, language, and whether we may use WhatsApp. You can change most of these under My account, Profile. Our staff can see your details and your requests. We keep a record of changes that staff make, such as a request’s status.</p>
        <p>When you log in, the website sets a cookie that keeps you logged in. It is not used for anything else.</p>
      </Section>

      <Section id="safety" title="Protection against misuse">
        <p>To stop bots and repeated sending, we count tries per network address, phone number and email address. These are stored only as scrambled codes, not as the original values, and are cleared from time to time.</p>
      </Section>

      <Section id="who" title="Who can see it">
        <p>Your details are stored with the database and hosting providers that run this website. We do not sell your details. We do not share them with anyone else except when the law requires it.</p>
      </Section>

      <Section id="choices" title="Your choices">
        <p>You can look at and change your account details yourself. To ask us to correct or delete your account or a request, contact us{c.phoneHref || c.email ? ":" : " at the shop."}</p>
        {(c.phoneHref || c.email) && (
          <ul>
            {c.phoneHref && <li><a href={c.phoneHref}>{c.phoneDisplay}</a></li>}
            {c.email && <li><a href={`mailto:${c.email}`} className="[overflow-wrap:anywhere]">{c.email}</a></li>}
          </ul>
        )}
        <p>See also our <Link href="/terms">terms of use</Link>.</p>
      </Section>
    </InfoPage>
  );
}
