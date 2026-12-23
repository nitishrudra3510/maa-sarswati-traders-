import Image from "next/image";
import Link from "next/link";
import { company } from "@/config/company";
import { getContact } from "@/features/settings/queries";
import { companyLinks, divisionNames, frontPageLinks, visibleLinks } from "@/config/menu";

const link = "inline-flex min-h-11 items-center no-underline hover:underline hover:underline-offset-4";

/**
 * Footer on deep green. Contact details come from settings: a hidden or empty value is not drawn.
 * Lists only pages that exist (front page sections today).
 */
export async function SiteFooter() {
  const c = await getContact();
  const links = visibleLinks(frontPageLinks);
  const company_ = visibleLinks(companyLinks);
  return (
    <footer className="on-dark bg-forest text-white">
      <div className="px-page py-[clamp(44px,6vw,80px)]">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:gap-12">
          <div>
            <p className="flex items-center gap-3">
              <Image src="/logo.jpg" alt="" width={48} height={48} className="size-12 flex-none rounded-full object-cover" />
              <span className="font-display text-[24px] leading-tight font-semibold">{company.name}</span>
            </p>
            <p className="mt-4 max-w-[28em] text-cream-text">Grain, fertilizers and construction materials, from Nawada since {company.since}.</p>
            <address className="mt-5 flex flex-col text-[17px] not-italic">
              {c.place && <span>{c.place}{c.pin ? ` ${c.pin}` : ""}</span>}
              {c.timings && <span>{c.timings}</span>}
              {c.phoneHref && (
                <a href={c.phoneHref} className={link}>
                  {c.phoneDisplay}
                </a>
              )}
              {c.email && (
                <a href={`mailto:${c.email}`} className={`${link} [overflow-wrap:anywhere]`}>
                  {c.email}
                </a>
              )}
              {c.gstin && <span>GSTIN {c.gstin}</span>}
              {c.fssai && <span>FSSAI {c.fssai}</span>}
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

          {company_.length > 0 && (
            <nav aria-label="Company">
              <h2 className="text-[15px] font-semibold tracking-[.16em] text-cream-text uppercase">Company</h2>
              <ul className="mt-3">
                {company_.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className={link}>
                      {l.label}
                    </Link>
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
