import Image from "next/image";
import Link from "next/link";
import { company } from "@/config/company";
import { callLink, frontPageLinks, quoteLink, visibleLinks } from "@/config/menu";
import { getContact } from "@/features/settings/queries";
import { ListLink } from "@/features/enquiry/ListLink";
import { AuthLinks } from "@/features/auth/AuthLinks";
import { MobileMenu } from "./MobileMenu";

export const FRONT_HEADER_ID = "front-header";

const linkClass = "inline-flex min-h-11 items-center font-medium whitespace-nowrap no-underline hover:underline hover:underline-offset-8";

/**
 * Header. Fixed over the green hero: transparent at the top, solid deep green after scrolling
 * (HeroMotion sets data-top). Fixed height, so nothing jumps. From 1024px everything is on one
 * line, and the smaller links move into the Menu button: at 1024 only Products, My list and the
 * account links stay; the page links join from 1280px, Get a quote from 1400px and Call from 1536px.
 * Below 1024px only the logo and the Menu button show. Without JS it is simply solid.
 */
export async function FrontHeader({ solid = false }: { solid?: boolean }) {
  const c = await getContact();
  return (
    <header id={FRONT_HEADER_ID} data-top={solid ? undefined : ""} className="front-header on-dark fixed inset-x-0 top-0 z-40 isolate text-white">
      <div className="px-page flex h-[72px] items-center gap-2 sm:gap-4 lg:h-[84px] xl:gap-6">
        <Link href="/" className="flex min-w-0 flex-1 items-center gap-2 no-underline sm:gap-3 lg:flex-none">
          <Image src="/logo.jpg" alt="" width={48} height={48} priority className="size-10 flex-none rounded-full sm:size-11 object-cover lg:size-12" />
          <span className="min-w-0 leading-tight [&>span]:truncate">
            <span className="block font-display text-[16px] sm:text-[18px] font-semibold whitespace-nowrap lg:text-[20px]">{company.name.replace(" Pvt. Ltd.", "")}</span>
            <span className="block text-[15px] whitespace-nowrap text-cream-text">Pvt. Ltd.<span className="max-sm:hidden"> · Nawada</span></span>
          </span>
        </Link>
        <nav aria-label="On this page" className="hidden flex-1 items-center justify-end gap-5 lg:flex xl:gap-7">
          {visibleLinks(frontPageLinks).map((l, i) => (
            <a key={l.href} href={l.href} className={`${linkClass}${i > 0 ? " max-xl:hidden" : ""}`}>
              {l.label}
            </a>
          ))}
          {c.phoneHref && (
            <a href={c.phoneHref} className={`${linkClass} max-2xl:hidden`}>
              {callLink.label}
            </a>
          )}
        </nav>
        <ListLink className="flex-none" />
        <AuthLinks />
        <Link href={quoteLink.href} className="btn btn-marigold hidden flex-none min-[1400px]:inline-flex">
          {quoteLink.label}
        </Link>
        <MobileMenu />
      </div>
    </header>
  );
}
