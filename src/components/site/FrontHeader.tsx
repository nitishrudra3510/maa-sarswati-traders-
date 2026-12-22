import Image from "next/image";
import Link from "next/link";
import { company } from "@/config/company";
import { frontPageLinks } from "@/config/menu";
import { MobileMenu } from "./MobileMenu";

export const FRONT_HEADER_ID = "front-header";

/**
 * Front page header. Fixed over the green hero: transparent at the top, solid deep green
 * after scrolling (HeroMotion sets data-top). Without JS it is simply solid.
 */
export function FrontHeader() {
  return (
    <header id={FRONT_HEADER_ID} data-top="" className="front-header on-dark fixed inset-x-0 top-0 z-40 isolate text-white">
      <div className="px-page flex h-[72px] items-center gap-6 lg:h-[84px]">
        <Link href="/" className="flex min-w-0 flex-1 items-center gap-3 no-underline">
          <Image src="/logo.jpg" alt="" width={48} height={48} priority className="size-11 flex-none rounded-full object-cover lg:size-12" />
          <span className="min-w-0 leading-tight">
            <span className="block font-display text-[18px] font-semibold whitespace-nowrap lg:text-[20px]">Maa Sarswati</span>
            <span className="block text-[15px] text-cream-text">Pvt. Ltd. · Nawada</span>
          </span>
        </Link>
        <nav aria-label="On this page" className="hidden items-center gap-8 min-[900px]:flex">
          {frontPageLinks.map((l) => (
            <a key={l.href} href={l.href} className="py-3 font-medium no-underline hover:underline hover:underline-offset-8">
              {l.label}
            </a>
          ))}
          <a href={company.phoneHref} className="py-3 font-medium no-underline hover:underline hover:underline-offset-8">
            {company.phoneDisplay}
          </a>
        </nav>
        <a href={company.quoteHref} target="_blank" rel="noopener noreferrer" className="btn btn-marigold hidden min-[900px]:inline-flex">
          Get a quote
        </a>
        <div>
          <MobileMenu dark />
        </div>
      </div>
    </header>
  );
}
