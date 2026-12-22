import { company } from "@/config/company";
import { accountLinks, canShow, listLink, modeLinks, searchAction, utilityLinks, visibleLinks } from "@/config/menu";
import { cn } from "@/lib/cn";
import { buttonClass } from "../ui/Button";
import { DesktopNav } from "./DesktopNav";
import { HeaderShell } from "./HeaderShell";
import { Logo } from "./Logo";
import { MobileMenu } from "./MobileMenu";
import { NavLink } from "./NavLink";

/** Header for normal pages (design SiteHeader, MenuOpen). */
export function SiteHeader() {
  const modes = visibleLinks(modeLinks);
  const utility = visibleLinks(utilityLinks);
  const account = visibleLinks(accountLinks);

  return (
    <HeaderShell nav={<DesktopNav />}>
      <div className="on-dark px-page flex flex-wrap items-center justify-between gap-x-5 gap-y-1 bg-navy py-1.5 text-[15px] text-white">
        {modes.length > 0 ? (
          <div role="group" aria-label="Choose how you are buying" className="flex gap-1">
            {modes.map((l) => (
              <NavLink key={l.href} href={l.href} className="rounded-[4px] px-3.5 py-2 font-semibold no-underline hover:bg-white hover:text-navy">
                {l.label}
              </NavLink>
            ))}
          </div>
        ) : (
          <span className="py-2 min-[900px]:hidden">{company.tagline}</span>
        )}
        <div className="hidden flex-wrap items-center gap-x-5 min-[900px]:flex">
          <a href={company.phoneHref} className="py-2 font-semibold">
            {company.phoneDisplay}
          </a>
          {utility.map((l) => (
            <NavLink key={l.href} href={l.href} className="py-2">
              {l.label}
            </NavLink>
          ))}
        </div>
      </div>

      <div className="px-page flex items-center gap-x-5 gap-y-3 border-b border-line bg-cream py-3">
        <Logo tagline className="flex-1 min-[900px]:flex-none" />
        {canShow(searchAction) && (
          <form action={searchAction} role="search" className="hidden flex-1 gap-2 min-[900px]:flex">
            <label htmlFor="header-q" className="sr-only">
              Search products
            </label>
            <input
              id="header-q"
              name="q"
              type="search"
              placeholder="Search wheat, DAP, cement"
              className="min-h-12 w-full rounded-ctl border border-field-line bg-card px-3"
            />
            <button type="submit" className={buttonClass("outline")}>
              Search
            </button>
          </form>
        )}
        <div className="ml-auto hidden items-center gap-4 min-[900px]:flex">
          {account.map((l) => (
            <NavLink key={l.href} href={l.href} className="py-2.5 font-semibold">
              {l.label}
            </NavLink>
          ))}
          {canShow(listLink.href) && (
            <NavLink href={listLink.href} className={buttonClass("cta")}>
              {listLink.label}
            </NavLink>
          )}
        </div>
        <MobileMenu />
      </div>
    </HeaderShell>
  );
}

/** Compact navy header of the front page (design Welcome). */
export function FrontHeader() {
  const account = visibleLinks(accountLinks);
  return (
    <HeaderShell>
      <div className="on-dark px-page flex items-center gap-x-6 gap-y-2 bg-navy py-3 text-white">
        <Logo round className="flex-1" />
        <nav aria-label="On this page" className="hidden gap-6 min-[900px]:flex">
          {[
            { label: "How we work", href: "#work" },
            { label: "What we supply", href: "#what" },
            { label: "Who it is for", href: "#who" },
          ].map((l) => (
            <a key={l.href} href={l.href} className="py-2.5 no-underline hover:underline">
              {l.label}
            </a>
          ))}
          {canShow("/rates") && (
            <NavLink href="/rates" className="py-2.5 no-underline hover:underline">
              Rates
            </NavLink>
          )}
        </nav>
        {account.map((l, i) => (
          <NavLink
            key={l.href}
            href={l.href}
            className={cn(i === 0 ? "py-3 font-semibold" : buttonClass("cta"), "hidden min-[900px]:inline-flex")}
          >
            {l.label}
          </NavLink>
        ))}
        <MobileMenu dark />
      </div>
    </HeaderShell>
  );
}
