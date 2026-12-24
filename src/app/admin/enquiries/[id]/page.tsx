import { notFound } from "next/navigation";
import { z } from "zod";
import { Field } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import { addNote, assignStaff, changeStatus, setCallAgain } from "@/features/admin/actions";
import { AdminShell } from "@/features/admin/AdminShell";
import { STATUSES, STATUS_LABEL } from "@/features/admin/labels";
import { getEnquiry } from "@/features/admin/queries";
import { BackLink, btn, cardClass, Notice, StatusBadge } from "@/features/admin/ui";
import { requireStaff } from "@/lib/auth";
import { formatDate, formatDateTime, formatPhone } from "@/lib/format";

const SAVED: Record<string, string> = {
  status: "Status saved.",
  assign: "Assignment saved.",
  date: "Call-again date saved.",
  note: "Note added.",
};
const ERRORS: Record<string, string> = {
  status: "Choose a status from the list.",
  assign: "Choose a person from the list.",
  date: "Enter a real date.",
  note: "Write a note of 1 to 2000 characters.",
  save: "Could not save. Nothing was changed. Try again.",
};

const h2 = "mb-3 font-display text-lg font-bold text-forest";
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function EnquiryPage({ params, searchParams }: PageProps<"/admin/enquiries/[id]">) {
  const { db, staff } = await requireStaff();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const sp = await searchParams;

  const result = await getEnquiry(db, id);
  if (!result.ok) {
    return (
      <AdminShell staff={staff}>
        <BackLink href="/admin/enquiries">All enquiries</BackLink>
        <Notice tone="error">Could not load this enquiry. Refresh the page. If it keeps happening, tell the owner.</Notice>
      </AdminShell>
    );
  }
  if (!result.data) notFound();
  const { enquiry: e, items, notes, history, people } = result.data;

  const saved = SAVED[one(sp.saved)];
  const error = ERRORS[one(sp.error)];
  const digits = e.phone.replace(/\D/g, "");
  const hello = `Hello ${e.full_name}, this is Maa Sarswati Pvt. Ltd. about your enquiry ${e.ref}.`;

  const rows: [string, string | null][] = [
    ["Buyer", e.buyer === "business" ? "Business" : "Home"],
    ["Business", e.business_name],
    ["Email", e.email],
    ["City", [e.city, e.state].filter(Boolean).join(", ")],
    ["Needed by", e.needed_by ? formatDate(e.needed_by) : null],
    ["Received", formatDateTime(e.created_at)],
    ["Assigned to", result.data.assignee],
    ["Call again on", e.call_again_on ? formatDate(e.call_again_on) : null],
  ];

  return (
    <AdminShell staff={staff}>
      <BackLink href="/admin/enquiries">All enquiries</BackLink>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-2xl font-bold text-forest md:text-3xl">{e.ref}</h1>
        <StatusBadge status={e.status} />
      </div>
      {saved && <Notice tone="ok">{saved}</Notice>}
      {error && <Notice tone="error">{error}</Notice>}

      <div className="grid gap-5 lg:grid-cols-[3fr_2fr]">
        <div className="space-y-5">
          <section aria-labelledby="customer" className={cardClass}>
            <h2 id="customer" className={h2}>Customer</h2>
            <p className="text-xl font-semibold">{e.full_name}</p>
            <p className="text-lg">{formatPhone(e.phone)}</p>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:flex">
              <a href={`tel:${e.phone}`} className={btn.main}>Call</a>
              <a href={`https://wa.me/${digits}?text=${encodeURIComponent(hello)}`} target="_blank" rel="noopener noreferrer" className={btn.gold}>
                WhatsApp<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </div>
            <dl className="mt-4 grid gap-x-4 gap-y-2 sm:grid-cols-[auto_1fr]">
              {rows.filter(([, v]) => v).map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="font-semibold text-muted">{k}</dt>
                  <dd className="break-words">{v}</dd>
                </div>
              ))}
            </dl>
            {e.message && (
              <>
                <h3 className="mt-4 font-semibold text-muted">Customer note</h3>
                <p className="whitespace-pre-wrap break-words">{e.message}</p>
              </>
            )}
          </section>

          <section aria-labelledby="items" className={cardClass}>
            <h2 id="items" className={h2}>Items ({items.length})</h2>
            {items.length === 0 ? <p>No items on this enquiry.</p> : (
              <ul className="divide-y divide-line">
                {items.map((i) => (
                  <li key={i.id} className="flex flex-wrap justify-between gap-x-4 py-2">
                    <span className="font-semibold">{i.product_name}</span>
                    <span>{Number(i.quantity)} {i.unit}</span>
                    {i.note && <span className="w-full text-[15px] text-muted">{i.note}</span>}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby="notes" className={cardClass}>
            <h2 id="notes" className={h2}>Notes</h2>
            <form action={addNote} className="mb-4">
              <input type="hidden" name="id" value={e.id} />
              <Field label="Add a note" name="body" multiline required maxLength={2000} rows={3} />
              <button type="submit" className={`${btn.main} mt-3`}>Add note</button>
            </form>
            {notes.length === 0 ? <p className="text-muted">No notes yet.</p> : (
              <ul className="space-y-3">
                {notes.map((n) => (
                  <li key={n.id} className="rounded-ctl bg-cream p-3">
                    <p className="whitespace-pre-wrap break-words">{n.body}</p>
                    <p className="mt-1 text-[15px] text-muted">{n.author} · {formatDateTime(n.created_at)}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <div className="space-y-5">
          <section aria-labelledby="manage" className={cardClass}>
            <h2 id="manage" className={h2}>Manage</h2>
            <form action={changeStatus} className="mb-5">
              <input type="hidden" name="id" value={e.id} />
              <Select label="Status" name="status" defaultValue={e.status} options={STATUSES.map((s) => ({ value: s, label: STATUS_LABEL[s] }))} />
              <button type="submit" className={`${btn.main} mt-3`}>Save status</button>
            </form>
            <form action={assignStaff} className="mb-5">
              <input type="hidden" name="id" value={e.id} />
              <Select label="Assigned to" name="assigned_to" defaultValue={e.assigned_to ?? ""} placeholder="Nobody" options={people.map((p) => ({ value: p.id, label: p.name }))} />
              <button type="submit" className={`${btn.main} mt-3`}>Save assignment</button>
            </form>
            <form action={setCallAgain}>
              <input type="hidden" name="id" value={e.id} />
              <Field label="Call again on" name="call_again_on" type="date" defaultValue={e.call_again_on ?? ""} hint="Leave empty to clear." />
              <button type="submit" className={`${btn.main} mt-3`}>Save date</button>
            </form>
          </section>

          <section aria-labelledby="history" className={cardClass}>
            <h2 id="history" className={h2}>History</h2>
            {history.length === 0 ? <p className="text-muted">No changes yet.</p> : (
              <ol className="space-y-3">
                {history.map((h) => (
                  <li key={h.id} className="border-l-4 border-leaf pl-3">
                    {h.lines.map((l) => <p key={l} className="font-semibold">{l}</p>)}
                    <p className="text-[15px] text-muted">{h.who} · {formatDateTime(h.at)}</p>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      </div>
    </AdminShell>
  );
}
