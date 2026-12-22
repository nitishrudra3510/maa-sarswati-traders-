import Link from "next/link";
import { AdminShell } from "@/features/admin/AdminShell";
import { STATUSES, STATUS_LABEL } from "@/features/admin/labels";
import { latestEnquiries, statusCounts } from "@/features/admin/queries";
import { EnquiryCards, EnquiryTable } from "@/features/admin/EnquiryList";
import { cardClass, Notice, PageHead } from "@/features/admin/ui";
import { requireStaff } from "@/lib/auth";

export default async function AdminHomePage() {
  const { db, staff } = await requireStaff();
  const [counts, latest] = await Promise.all([statusCounts(db), latestEnquiries(db, 10)]);

  return (
    <AdminShell staff={staff}>
      <PageHead title="Dashboard" />
      {!counts.ok || !latest.ok ? (
        <Notice tone="error">Could not load enquiries. Refresh the page. If it keeps happening, tell the owner.</Notice>
      ) : (
        <>
          <section aria-labelledby="counts">
            <h2 id="counts" className="sr-only">Enquiries by status</h2>
            <ul className="grid grid-cols-2 gap-3 md:grid-cols-5">
              {STATUSES.map((s) => (
                <li key={s}>
                  <Link href={`/admin/enquiries?status=${s}`} className={`${cardClass} block min-h-12 hover:border-forest`}>
                    <span className="block font-display text-3xl font-bold text-forest">{counts.data[s]}</span>
                    <span className="text-[15px] font-semibold text-muted">{STATUS_LABEL[s]}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="latest" className="mt-8">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 id="latest" className="font-display text-xl font-bold text-forest">Latest 10 enquiries</h2>
              <Link href="/admin/enquiries" className="inline-flex min-h-11 items-center font-semibold text-forest underline underline-offset-4">See all</Link>
            </div>
            {latest.data.length === 0 ? <p className={cardClass}>No enquiries yet.</p> : (
              <>
                <EnquiryCards rows={latest.data} />
                <EnquiryTable rows={latest.data} caption="Latest 10 enquiries" />
              </>
            )}
          </section>
        </>
      )}
    </AdminShell>
  );
}
