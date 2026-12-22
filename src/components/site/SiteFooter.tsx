import { company } from "@/config/company";
import { footerColumns, visibleLinks } from "@/config/menu";
import { buttonClass } from "../ui/Button";
import { NavLink } from "./NavLink";
import { Unconfirmed } from "./Unconfirmed";

/** Footer (design SiteFooter). Unconfirmed PIN, GSTIN and CIN are hidden on the live site. */
export function SiteFooter() {
  const columns = footerColumns.map((c) => ({ ...c, links: visibleLinks(c.links) })).filter((c) => c.links.length > 0);
  const ratesText = encodeURIComponent("Hello, please send me today's rates.");
  return (
    <footer className="on-dark bg-navy-deep text-white">
      <div className="px-page py-section pb-6">
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-white/35 pb-7">
          <div className="flex flex-col gap-1">
            <p className="text-[23px] font-bold">{company.name}</p>
            <p>
              {company.place} <Unconfirmed>[CONFIRM PIN CODE]</Unconfirmed>
            </p>
            <p className="flex flex-wrap gap-x-4">
              <a href={company.phoneHref}>{company.phoneDisplay}</a>
              <a href={`mailto:${company.email}`} className="[overflow-wrap:anywhere]">
                {company.email}
              </a>
            </p>
          </div>
          <a href={`${company.whatsappHref}?text=${ratesText}`} target="_blank" rel="noopener noreferrer" className={buttonClass("cta")}>
            Get rates on WhatsApp
          </a>
        </div>

        {columns.length > 0 && (
          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-7 pt-7 sm:grid-cols-[repeat(auto-fit,minmax(150px,1fr))]">
            {columns.map((c) => (
              <div key={c.title} className="flex flex-col">
                <p className="mb-1.5 font-bold">{c.title}</p>
                {c.links.map((l) => (
                  <NavLink key={l.label} href={l.href} className="py-2 no-underline hover:underline">
                    {l.label}
                  </NavLink>
                ))}
              </div>
            ))}
          </nav>
        )}

        <p className="mt-8 flex flex-wrap gap-x-4 border-t border-white/35 pt-4 text-[15px]">
          <span>© 2026 {company.name}</span>
          <Unconfirmed>GSTIN [TO BE ADDED]</Unconfirmed>
          <Unconfirmed>CIN [TO BE ADDED]</Unconfirmed>
        </p>
      </div>
    </footer>
  );
}
