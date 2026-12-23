import Link from "next/link";
import { AccountShell, panel } from "@/features/account/AccountShell";
import { EnquiryCards } from "@/features/account/EnquiryCards";
import { listOwnEnquiries, requireCustomer } from "@/features/account/server";
import { LogoutButton } from "@/features/auth/LogoutButton";
import { ACCOUNT_TYPES } from "@/features/auth/schema";

export default async function AccountPage() {
  const { db, user } = await requireCustomer("/account");
  const [{ data: profile }, enquiries] = await Promise.all([
    db.from("profiles").select("full_name, account_type, role").eq("id", user.id).maybeSingle(),
    listOwnEnquiries(db, user.id, 3),
  ]);
  const name = profile?.full_name.trim() || "";
  const type = ACCOUNT_TYPES.find((t) => t.value === profile?.account_type)?.label;
  const isStaff = profile?.role === "staff" || profile?.role === "owner";

  return (
    <AccountShell current="/account" title={name ? `Welcome, ${name}` : "My account"} intro={type ? `Account type: ${type}` : undefined}>
      <div className="flex flex-wrap gap-3">
        <Link href="/quote" className="btn btn-marigold">Get a new quote</Link>
        <Link href="/products" className="btn btn-ghost-dark">Browse products</Link>
        {isStaff && <Link href="/admin" className="btn btn-ghost-dark">Go to admin</Link>}
        <LogoutButton />
      </div>

      <section aria-labelledby="latest-h" className="mt-10">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6">
          <h2 id="latest-h" className="font-display text-[clamp(24px,2.4vw,32px)] font-semibold">Latest enquiries</h2>
          {enquiries && enquiries.length > 0 && <Link href="/account/enquiries" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">See all</Link>}
        </div>
        <div className="mt-4 max-w-[48em]">
          {enquiries === null ? (
            <p role="alert" className={panel}>We could not load your enquiries. Please try again in a few minutes.</p>
          ) : enquiries.length === 0 ? (
            <div className={panel}>
              <p className="text-[18px]">You have not sent a quote request yet.</p>
              <Link href="/products" className="btn btn-marigold mt-4">Choose products</Link>
            </div>
          ) : (
            <EnquiryCards rows={enquiries} />
          )}
        </div>
      </section>
    </AccountShell>
  );
}
