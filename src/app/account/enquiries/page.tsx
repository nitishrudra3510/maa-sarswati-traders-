import Link from "next/link";
import type { Metadata } from "next";
import { AccountShell, panel } from "@/features/account/AccountShell";
import { EnquiryCards } from "@/features/account/EnquiryCards";
import { listOwnEnquiries, requireCustomer } from "@/features/account/server";

export const metadata: Metadata = { title: "My enquiries" };

export default async function EnquiriesPage() {
  const { db, user } = await requireCustomer("/account/enquiries");
  const rows = await listOwnEnquiries(db, user.id);
  return (
    <AccountShell current="/account/enquiries" title="My enquiries" intro="Quote requests you sent while logged in.">
      <div className="max-w-[48em]">
        {rows === null ? (
          <p role="alert" className={panel}>We could not load your enquiries. Please try again in a few minutes.</p>
        ) : rows.length === 0 ? (
          <div className={panel}>
            <p className="text-[18px]">You have not sent a quote request yet.</p>
            <Link href="/products" className="btn btn-marigold mt-4">Choose products</Link>
          </div>
        ) : (
          <EnquiryCards rows={rows} />
        )}
      </div>
    </AccountShell>
  );
}
