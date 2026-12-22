import "server-only";
import type { createServerSupabase } from "@/lib/supabase/server";
import type { EnquiryRow, EnquiryStatus } from "@/lib/supabase/database.types";
import { STATUSES, STATUS_LABEL } from "./labels";
import { PAGE_SIZE, type ListParams } from "./params";

/** The signed-in user's client (from requireStaff). Never the secret-key client. */
export type Db = Awaited<ReturnType<typeof createServerSupabase>>;

export type EnquiryListRow = Pick<EnquiryRow, "id" | "ref" | "full_name" | "phone" | "city" | "status" | "created_at" | "call_again_on" | "assigned_to">;
const LIST_COLUMNS = "id, ref, full_name, phone, city, status, created_at, call_again_on, assigned_to";

export type Result<T> = { ok: true; data: T } | { ok: false };

function fail(where: string, error: { code?: string } | null): { ok: false } {
  console.error(`[admin] ${where} failed: ${error?.code ?? "unknown"}`);
  return { ok: false };
}

export async function statusCounts(db: Db): Promise<Result<Record<EnquiryStatus, number>>> {
  const results = await Promise.all(
    STATUSES.map((s) => db.from("enquiries").select("id", { count: "exact", head: true }).eq("status", s)),
  );
  const bad = results.find((r) => r.error);
  if (bad) return fail("counts", bad.error);
  const counts = Object.fromEntries(STATUSES.map((s, i) => [s, results[i]?.count ?? 0])) as Record<EnquiryStatus, number>;
  return { ok: true, data: counts };
}

export async function latestEnquiries(db: Db, n = 10): Promise<Result<EnquiryListRow[]>> {
  const { data, error } = await db.from("enquiries").select(LIST_COLUMNS).order("created_at", { ascending: false }).limit(n);
  return error ? fail("latest", error) : { ok: true, data: (data ?? []) as EnquiryListRow[] };
}

/** Search words become safe filter text: no characters that PostgREST reads as filter syntax. */
function searchClause(q: string) {
  const text = q.replace(/[,()%*\\"]/g, " ").replace(/\s+/g, " ").trim();
  if (!text) return null;
  const ms = /^ms[\s-]*(\d+)$/i.exec(text);
  const parts = [ms ? `ref.ilike.MS-${ms[1]}` : `ref.ilike.%${text}%`, `full_name.ilike.%${text}%`];
  let digits = text.replace(/\D/g, "");
  if (digits.length > 10 && digits.startsWith("91")) digits = digits.slice(2);
  if (!ms && digits.length >= 3 && /^[\d\s+-]+$/.test(text)) parts.push(`phone.ilike.%${digits}%`);
  return parts.join(",");
}

const nextDay = (d: string) => new Date(Date.parse(`${d}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10);

export async function listEnquiries(db: Db, p: ListParams): Promise<Result<{ rows: EnquiryListRow[]; total: number }>> {
  let query = db.from("enquiries").select(LIST_COLUMNS, { count: "exact" });
  const clause = searchClause(p.q);
  if (clause) query = query.or(clause);
  if (p.status) query = query.eq("status", p.status);
  // Dates are India dates; the end day is included.
  if (p.from) query = query.gte("created_at", `${p.from}T00:00:00+05:30`);
  if (p.to) query = query.lt("created_at", `${nextDay(p.to)}T00:00:00+05:30`);
  const start = (p.page - 1) * PAGE_SIZE;
  const { data, error, count } = await query.order("created_at", { ascending: false }).range(start, start + PAGE_SIZE - 1);
  // A page number past the end (PGRST103) is not a fault: show "no match".
  if (error?.code === "PGRST103") return { ok: true, data: { rows: [], total: 0 } };
  return error ? fail("list", error) : { ok: true, data: { rows: (data ?? []) as EnquiryListRow[], total: count ?? 0 } };
}

export type StaffPerson = { id: string; name: string };

export async function staffPeople(db: Db): Promise<StaffPerson[]> {
  const { data, error } = await db.from("profiles").select("id, full_name, email").in("role", ["staff", "owner"]);
  if (error) {
    fail("staff list", error);
    return [];
  }
  return (data ?? []).map((p) => ({ id: p.id, name: p.full_name.trim() || p.email || "Staff" }));
}

export type HistoryEntry = { id: number; at: string; who: string; lines: string[] };

export async function getEnquiry(db: Db, id: string) {
  const [enq, items, notes, log, people] = await Promise.all([
    db.from("enquiries").select("*").eq("id", id).maybeSingle(),
    db.from("enquiry_items").select("id, product_name, quantity, unit, note").eq("enquiry_id", id).order("product_name"),
    db.from("enquiry_notes").select("id, author_id, body, created_at").eq("enquiry_id", id).order("created_at", { ascending: false }),
    db.from("change_log").select("id, actor_id, action, before, after, created_at").eq("table_name", "enquiries").eq("row_id", id).order("created_at", { ascending: false }),
    staffPeople(db),
  ]);
  const err = enq.error ?? items.error ?? notes.error ?? log.error;
  if (err) return fail("enquiry", err);
  if (!enq.data) return { ok: true as const, data: null };

  const name = new Map(people.map((p) => [p.id, p.name]));
  const who = (uid: string | null) => (uid ? (name.get(uid) ?? "Staff member") : "System");
  const label = (v: unknown) => (typeof v === "string" ? v : "");

  const history: HistoryEntry[] = [];
  for (const row of log.data ?? []) {
    const before = (row.before ?? {}) as Record<string, unknown>;
    const after = (row.after ?? {}) as Record<string, unknown>;
    const lines: string[] = [];
    if (before.status !== after.status) {
      const from = STATUS_LABEL[label(before.status) as EnquiryStatus] ?? "none";
      lines.push(`Status: ${from} to ${STATUS_LABEL[label(after.status) as EnquiryStatus] ?? "none"}`);
    }
    if (before.assigned_to !== after.assigned_to) {
      lines.push(after.assigned_to ? `Assigned to ${who(label(after.assigned_to))}` : "Assignment removed");
    }
    if (lines.length) history.push({ id: row.id, at: row.created_at, who: who(row.actor_id), lines });
  }

  return {
    ok: true as const,
    data: {
      enquiry: enq.data as EnquiryRow,
      items: items.data ?? [],
      notes: (notes.data ?? []).map((n) => ({ ...n, author: who(n.author_id) })),
      history,
      people,
      assignee: enq.data.assigned_to ? who(enq.data.assigned_to) : null,
    },
  };
}
