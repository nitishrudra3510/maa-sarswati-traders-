import Image from "next/image";
import Link from "next/link";
import { company } from "@/config/company";
import { callLink, frontPageLinks, quoteLink, visibleLinks } from "@/config/menu";
import { ListLink } from "@/features/enquiry/ListLink";
import { MobileMenu } from "./MobileMenu";

export const FRONT_HEADER_ID = "front-header";

const linkClass = "py-3 font-medium whitespace-nowrap no-underline hover:underline hover:underline-offset-8";

/**
 * Header. Fixed over the green hero: transparent at the top, solid deep green after scrolling
 * (HeroMotion sets data-top). Fixed height, so nothing jumps. From 1024px everything is on one
 * line; below that only the logo and a Menu button show. Without JS it is simply solid.
 */
export function FrontHeader({ solid = false }: { solid?: boolean }) {
  return (
    <header id={FRONT_HEADER_ID} data-top={solid ? undefined : ""} className="front-header on-dark fixed inset-x-0 top-0 z-40 isolate text-white">
      <div className="px-page flex h-[72px] items-center gap-5 lg:h-[84px] xl:gap-8">
        <Link href="/" className="flex min-w-0 flex-1 items-center gap-3 no-underline lg:flex-none">
          <Image src="/logo.jpg" alt="" width={48} height={48} priority className="size-11 flex-none rounded-full object-cover lg:size-12" />
          <span className="min-w-0 leading-tight">
            <span className="block font-display text-[18px] font-semibold whitespace-nowrap lg:text-[20px]">{company.name.replace(" Pvt. Ltd.", "")}</span>
            <span className="block text-[15px] whitespace-nowrap text-cream-text">Pvt. Ltd. · Nawada</span>
          </span>
        </Link>
        <nav aria-label="On this page" className="hidden flex-1 items-center justify-end gap-5 lg:flex xl:gap-8">
          {visibleLinks(frontPageLinks).map((l) => (
            <a key={l.href} href={l.href} className={linkClass}>
              {l.label}
            </a>
          ))}
          <a href={callLink.href} className={linkClass}>
            {callLink.label}
          </a>
        </nav>
        <ListLink />
        <Link href={quoteLink.href} className="btn btn-marigold hidden flex-none lg:inline-flex">
          {quoteLink.label}
        </Link>
        <MobileMenu />
      </div>
    </header>
  );
}
