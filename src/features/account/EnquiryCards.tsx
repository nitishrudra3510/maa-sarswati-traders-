import Link from "next/link";
import { formatDateTime } from "@/lib/format";
import { CUSTOMER_STATUS } from "./server";
import type { EnquiryStatus } from "@/lib/supabase/database.types";

export type EnquirySummary = { id: string; ref: string; status: EnquiryStatus; created_at: string; city: string; products: string[] };

const shortList = (names: string[]) => (names.length <= 3 ? names.join(", ") : `${names.slice(0, 3).join(", ")} and ${names.length - 3} more`);

export function EnquiryCards({ rows }: { rows: EnquirySummary[] }) {
  return (
    <ul className="grid gap-3">
      {rows.map((r) => (
        <li key={r.id} className="rounded-[18px] border border-line bg-white p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
            <Link href={`/account/enquiries/${r.id}`} className="inline-flex min-h-11 items-center font-display text-[20px] font-bold text-forest underline underline-offset-4">
              {r.ref}
            </Link>
            <span className="rounded-[6px] bg-pale-green px-2.5 py-1 text-[15px] font-semibold">{CUSTOMER_STATUS[r.status]}</span>
          </div>
          {r.products.length > 0 && <p className="mt-1 text-[17px]">{shortList(r.products)}</p>}
          <p className="mt-1 text-[15px] text-[#4a5750]">{formatDateTime(r.created_at)} · {r.city}</p>
        </li>
      ))}
    </ul>
  );
}
