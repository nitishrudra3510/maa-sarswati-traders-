import type { Metadata } from "next";
import Link from "next/link";
import { FrontHeader } from "@/components/site/FrontHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { callLink, quoteLink } from "@/config/menu";
import { ContactProvider } from "@/features/settings/ContactProvider";
import { getContact } from "@/features/settings/queries";
import "@/features/front/front.css";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

/** 404 in the Harvest look: same header and footer, and clear ways back. */
export default async function NotFound() {
  const contact = await getContact();
  return (
    <ContactProvider contact={contact}>
      <FrontHeader solid />
      <main id="main" className="on-dark bg-forest text-white">
        <div className="px-page flex min-h-[70svh] flex-col justify-center pt-[calc(72px+48px)] pb-16 lg:pt-[calc(84px+48px)]">
          <p className="text-[15px] font-semibold tracking-[.16em] text-marigold uppercase">Error 404</p>
          <h1 className="mt-4 text-[clamp(36px,5vw,72px)] leading-[1.06] tracking-[-0.03em]">This page is not here.</h1>
          <p lang="hi" className="mt-4 font-display text-[clamp(22px,2.4vw,32px)] leading-[1.5] font-semibold text-cream-text">
            यह पेज नहीं मिला।
          </p>
          <p className="mt-4 max-w-[34em] text-[18px] leading-[1.65] text-[#dfe7dc]">
            The link may be old or mistyped. You can go back to the front page, look at our products, or ask us for a quote.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
            <Link href="/" className="btn btn-marigold">
              Go to front page
            </Link>
            <Link href="/products" className="btn btn-ghost">
              See products <span className="arr" aria-hidden="true">→</span>
            </Link>
            <Link href={quoteLink.href} className="btn btn-ghost">
              {quoteLink.label}
            </Link>
          </div>
          {contact.phoneHref && (
            <p className="mt-6 text-[15px] text-cream-text">
              Or {callLink.label.toLowerCase()}{" "}
              <a href={contact.phoneHref} className="inline-flex min-h-11 items-center font-semibold text-white">
                {contact.phoneDisplay}
              </a>
            </p>
          )}
        </div>
      </main>
      <SiteFooter />
    </ContactProvider>
  );
}
