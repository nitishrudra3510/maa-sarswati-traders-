import Link from "next/link";
import { AdminShell } from "@/features/admin/AdminShell";
import { EnquiryCards, EnquiryTable } from "@/features/admin/EnquiryList";
import { STATUSES, STATUS_LABEL } from "@/features/admin/labels";
import { listHref, PAGE_SIZE, parseListParams } from "@/features/admin/params";
import { listEnquiries } from "@/features/admin/queries";
import { btn, cardClass, Notice, PageHead } from "@/features/admin/ui";
import { Field } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import { requireStaff } from "@/lib/auth";

export default async function EnquiriesPage({ searchParams }: PageProps<"/admin/enquiries">) {
  const { db, staff } = await requireStaff();
  const params = parseListParams(await searchParams);
  const result = await listEnquiries(db, params);
  const filtered = Boolean(params.q || params.status || params.from || params.to);

  const total = result.ok ? result.data.total : 0;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <AdminShell staff={staff}>
      <PageHead title="Enquiries" />

      {/* A GET form: the search and filters live in the URL. */}
      <form action="/admin/enquiries" method="get" className={`${cardClass} mb-5 grid gap-3 md:grid-cols-[2fr_1fr_1fr_1fr_auto] md:items-end`}>
        <Field label="Search" name="q" type="search" defaultValue={params.q} hint="MS number, name or phone" />
        <Select label="Status" name="status" defaultValue={params.status} placeholder="All" options={STATUSES.map((s) => ({ value: s, label: STATUS_LABEL[s] }))} />
        <Field label="From date" name="from" type="date" defaultValue={params.from} />
        <Field label="To date" name="to" type="date" defaultValue={params.to} />
        <div className="flex gap-2">
          <button type="submit" className={btn.main}>Search</button>
          {filtered && <Link href="/admin/enquiries" className={btn.light}>Clear</Link>}
        </div>
      </form>

      {!result.ok ? (
        <Notice tone="error">Could not load enquiries. Refresh the page. If it keeps happening, tell the owner.</Notice>
      ) : result.data.rows.length === 0 ? (
        <p className={cardClass}>{filtered ? "No enquiry matches. Try fewer words or clear the filters." : "No enquiries yet."}</p>
      ) : (
        <>
          <p className="mb-3 text-muted" aria-live="polite">
            {total} {total === 1 ? "enquiry" : "enquiries"}
            {pages > 1 && ` · page ${Math.min(params.page, pages)} of ${pages}`}
          </p>
          <EnquiryCards rows={result.data.rows} />
          <EnquiryTable rows={result.data.rows} caption="Enquiries" />
          {pages > 1 && (
            <nav aria-label="Pages" className="mt-5 flex items-center justify-between gap-3">
              {params.page > 1 ? <Link href={listHref({ ...params, page: params.page - 1 })} className={btn.light}>Previous</Link> : <span />}
              {params.page < pages && <Link href={listHref({ ...params, page: params.page + 1 })} className={btn.light}>Next</Link>}
            </nav>
          )}
        </>
      )}
    </AdminShell>
  );
}
