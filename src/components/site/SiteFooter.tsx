import Image from "next/image";
import { company } from "@/config/company";
import { divisionNames, frontPageLinks, visibleLinks } from "@/config/menu";

const link = "inline-block py-2 no-underline hover:underline hover:underline-offset-4";

/**
 * Footer on deep green. Only confirmed facts: no PIN code, GSTIN, licences or timings.
 * Lists only pages that exist (front page sections today).
 */
export function SiteFooter() {
  const links = visibleLinks(frontPageLinks);
  return (
    <footer className="on-dark bg-forest text-white">
      <div className="px-page py-[clamp(44px,6vw,80px)]">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr] md:gap-12">
          <div>
            <p className="flex items-center gap-3">
              <Image src="/logo.jpg" alt="" width={48} height={48} className="size-12 flex-none rounded-full object-cover" />
              <span className="font-display text-[24px] leading-tight font-semibold">{company.name}</span>
            </p>
            <p className="mt-4 max-w-[28em] text-cream-text">Grain, fertilizers and construction materials, from Nawada since {company.since}.</p>
            <address className="mt-5 flex flex-col text-[17px] not-italic">
              <span>{company.place}</span>
              <a href={company.phoneHref} className={link}>
                {company.phoneDisplay}
              </a>
              <a href={`mailto:${company.email}`} className={`${link} [overflow-wrap:anywhere]`}>
                {company.email}
              </a>
            </address>
          </div>

          <div>
            <h2 className="text-[15px] font-semibold tracking-[.16em] text-cream-text uppercase">Our 3 divisions</h2>
            <ul className="mt-3">
              {divisionNames.map((n) => (
                <li key={n} className="py-2">
                  {n}
                </li>
              ))}
            </ul>
          </div>

          {links.length > 0 && (
            <nav aria-label="Footer">
              <h2 className="text-[15px] font-semibold tracking-[.16em] text-cream-text uppercase">On this page</h2>
              <ul className="mt-3">
                {links.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} className={link}>
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>

        <p className="mt-10 border-t border-white/25 pt-5 text-[15px] text-cream-text">© 2026 {company.name}</p>
      </div>
    </footer>
  );
}
