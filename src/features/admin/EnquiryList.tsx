import Link from "next/link";
import { formatDate, formatDateTime, formatPhone } from "@/lib/format";
import type { EnquiryListRow } from "./queries";
import { cardClass, StatusBadge } from "./ui";

/** Phone: one card per enquiry. */
export function EnquiryCards({ rows }: { rows: EnquiryListRow[] }) {
  return (
    <ul className="space-y-3 md:hidden">
      {rows.map((r) => (
        <li key={r.id} className={cardClass}>
          <div className="flex items-start justify-between gap-3">
            <Link href={`/admin/enquiries/${r.id}`} className="inline-flex min-h-11 items-center font-display text-lg font-bold text-forest underline underline-offset-4">
              {r.ref}
            </Link>
            <StatusBadge status={r.status} />
          </div>
          <p className="font-semibold">{r.full_name}</p>
          <p className="text-muted">{formatPhone(r.phone)} · {r.city}</p>
          <p className="mt-1 text-[15px] text-muted">{formatDateTime(r.created_at)}</p>
          {r.call_again_on && <p className="text-[15px] font-semibold">Call again: {formatDate(r.call_again_on)}</p>}
        </li>
      ))}
    </ul>
  );
}

/** Tablet and desktop: a table. */
export function EnquiryTable({ rows, caption }: { rows: EnquiryListRow[]; caption: string }) {
  return (
    <div className="hidden overflow-x-auto md:block">
      <table className="w-full border-separate border-spacing-0 overflow-clip rounded-card border border-line bg-card text-left [&_td]:border-b [&_td]:border-line [&_td]:px-3.5 [&_td]:py-2 [&_th]:border-b [&_th]:border-line [&_th]:bg-sand-soft [&_th]:px-3.5 [&_th]:py-2.5 [&_th]:text-[15px] [&_tbody_tr:last-child>*]:border-b-0">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            <th scope="col">Number</th>
            <th scope="col">Name</th>
            <th scope="col">Phone</th>
            <th scope="col">City</th>
            <th scope="col">Status</th>
            <th scope="col">Received</th>
            <th scope="col">Call again</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td>
                <Link href={`/admin/enquiries/${r.id}`} className="inline-flex min-h-11 items-center font-semibold text-forest underline underline-offset-4">{r.ref}</Link>
              </td>
              <td>{r.full_name}</td>
              <td className="whitespace-nowrap">{formatPhone(r.phone)}</td>
              <td>{r.city}</td>
              <td><StatusBadge status={r.status} /></td>
              <td className="whitespace-nowrap">{formatDateTime(r.created_at)}</td>
              <td className="whitespace-nowrap">{r.call_again_on ? formatDate(r.call_again_on) : "–"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
