import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import type { EnquiryStatus } from "@/lib/supabase/database.types";

/**
 * Signed-in customer for an /account page or action. Checked on the server with Supabase Auth.
 * `db` is the person's own client, so row level security applies on top of the checks here.
 */
export async function requireCustomer(next: string) {
  await connection();
  const db = await createServerSupabase();
  const { data } = await db.auth.getUser();
  if (!data.user) redirect(`/login?next=${encodeURIComponent(next)}`);
  return { db, user: data.user };
}

/** Plain words for a customer. Staff labels stay in admin. */
export const CUSTOMER_STATUS: Record<EnquiryStatus, string> = {
  new: "Received",
  contacted: "We have been in touch",
  quotation_sent: "Quote sent",
  converted: "Order confirmed",
  closed: "Closed",
};

/**
 * The only enquiry columns a customer page may read. No assigned staff, no call-again date, no notes.
 * Always filtered by the signed-in person's id as well as by row level security.
 */
const ENQUIRY_COLUMNS = "id, ref, status, created_at, buyer, full_name, phone, email, business_name, city, state, needed_by, message" as const;

type Db = Awaited<ReturnType<typeof createServerSupabase>>;

/** This person's enquiries, newest first, each with its product names. null = could not be read. */
export async function listOwnEnquiries(db: Db, userId: string, limit?: number) {
  let q = db.from("enquiries").select("id, ref, status, created_at, city").eq("customer_id", userId).order("created_at", { ascending: false });
  if (limit) q = q.limit(limit);
  const { data, error } = await q;
  if (error) {
    console.error(`[account] list enquiries failed: ${error.code ?? "unknown"}`);
    return null;
  }
  if (data.length === 0) return [];
  const items = await db.from("enquiry_items").select("enquiry_id, product_name").in("enquiry_id", data.map((e) => e.id));
  if (items.error) console.error(`[account] list items failed: ${items.error.code ?? "unknown"}`);
  return data.map((e) => ({ ...e, products: (items.data ?? []).filter((i) => i.enquiry_id === e.id).map((i) => i.product_name) }));
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type OwnItem = { name: string; quantity: number; unit: string; slug: string | null; nameHi: string; units: string[] };

/** One enquiry of this person, or null (somebody else's enquiry looks the same as a missing one). */
export async function getOwnEnquiry(db: Db, userId: string, id: string) {
  if (!UUID.test(id)) return null;
  const { data, error } = await db.from("enquiries").select(ENQUIRY_COLUMNS).eq("id", id).eq("customer_id", userId).maybeSingle();
  if (error) {
    console.error(`[account] read enquiry failed: ${error.code ?? "unknown"}`);
    return null;
  }
  if (!data) return null;
  const rows = await db.from("enquiry_items").select("product_id, product_name, quantity, unit").eq("enquiry_id", data.id);
  const ids = [...new Set((rows.data ?? []).flatMap((r) => (r.product_id ? [r.product_id] : [])))];
  // Visitors and customers only get visible products back, so a hidden product just has no slug.
  const prods = ids.length ? await db.from("products").select("id, slug, name_hi, units").in("id", ids) : { data: [] };
  const by = new Map((prods.data ?? []).map((p) => [p.id, p]));
  const items: OwnItem[] = (rows.data ?? []).map((r) => {
    const p = r.product_id ? by.get(r.product_id) : undefined;
    return { name: r.product_name, quantity: Number(r.quantity), unit: r.unit, slug: p?.slug ?? null, nameHi: p?.name_hi ?? "", units: p?.units ?? [] };
  });
  return { ...data, items };
}
