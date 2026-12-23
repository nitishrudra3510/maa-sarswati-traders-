import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AccountShell, panel } from "@/features/account/AccountShell";
import { AskAgain, type AskAgainItem } from "@/features/account/AskAgain";
import { CUSTOMER_STATUS, getOwnEnquiry, requireCustomer } from "@/features/account/server";
import { unitName } from "@/features/products/filters";
import { formatDate, formatDateTime, formatPhone } from "@/lib/format";

export const metadata: Metadata = { title: "Enquiry" };

export default async function EnquiryPage({ params }: PageProps<"/account/enquiries/[id]">) {
  const { id } = await params;
  const { db, user } = await requireCustomer(`/account/enquiries/${id}`);
  const e = await getOwnEnquiry(db, user.id, id);
  // Somebody else's enquiry looks exactly like one that does not exist.
  if (!e) notFound();

  const again: AskAgainItem[] = e.items.flatMap((i) => (i.slug ? [{ slug: i.slug, name: i.name, nameHi: i.nameHi, units: i.units, quantity: i.quantity, unit: i.unit }] : []));
  const details: Array<[string, string]> = [
    ["Name", e.full_name],
    ["Mobile", formatPhone(e.phone)],
    ...(e.email ? ([["Email", e.email]] as Array<[string, string]>) : []),
    ...(e.business_name ? ([["Business", e.business_name]] as Array<[string, string]>) : []),
    ["Place", [e.city, e.state].filter(Boolean).join(", ")],
    ...(e.needed_by ? ([["Needed by", formatDate(e.needed_by)]] as Array<[string, string]>) : []),
    ...(e.message ? ([["Your note", e.message]] as Array<[string, string]>) : []),
  ];

  return (
    <AccountShell current="/account/enquiries" title={`Enquiry ${e.ref}`} intro={`Sent on ${formatDateTime(e.created_at)}`}>
      <div className="grid max-w-[48em] gap-6">
        <p className="text-[18px]">
          Status: <strong className="rounded-[6px] bg-pale-green px-2.5 py-1">{CUSTOMER_STATUS[e.status]}</strong>
        </p>

        <section aria-labelledby="items-h" className={panel}>
          <h2 id="items-h" className="font-display text-[24px] font-semibold">Products</h2>
          <ul className="mt-3 divide-y divide-line">
            {e.items.map((i, n) => (
              <li key={n} className="flex flex-wrap justify-between gap-x-4 py-2.5 text-[18px]">
                <span>{i.name}</span>
                <span className="font-semibold">{i.quantity} {unitName(i.unit)}</span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="details-h" className={panel}>
          <h2 id="details-h" className="font-display text-[24px] font-semibold">Details you sent</h2>
          <dl className="mt-3 divide-y divide-line">
            {details.map(([k, v]) => (
              <div key={k} className="grid gap-1 py-2.5 text-[17px] sm:grid-cols-[1fr_2.2fr] sm:gap-4">
                <dt className="font-semibold">{k}</dt>
                <dd className="break-words">{v}</dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="flex flex-wrap items-center gap-3">
          {again.length > 0 && <AskAgain items={again} />}
          <Link href="/account/enquiries" className="btn btn-ghost-dark">Back to my enquiries</Link>
        </div>
        {again.length === 0 && <p className="text-[16px] text-[#4a5750]">These products are not on the website now, so they cannot be added to a new quote automatically.</p>}
      </div>
    </AccountShell>
  );
}
