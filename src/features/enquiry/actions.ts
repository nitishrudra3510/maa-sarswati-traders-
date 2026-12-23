"use server";

import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { createServerSupabase } from "@/lib/supabase/server";
import { enquirySchema, type FieldErrors } from "./schema";

export type SubmitResult =
  | { ok: true; ref: string | null }
  | { ok: false; kind: "invalid"; errors: FieldErrors }
  | { ok: false; kind: "limit" }
  | { ok: false; kind: "failed" };

const HOUR = 3600;
const hash = (value: string) => createHmac("sha256", process.env.SUPABASE_SECRET_KEY ?? "").update(value).digest("hex").slice(0, 32);

async function clientIp() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

/** The signed-in person's id, or null for a guest (or if the session cannot be read: guests may still send). */
async function sessionUserId() {
  try {
    const { data } = await (await createServerSupabase()).auth.getUser();
    return data.user?.id ?? null;
  } catch {
    return null;
  }
}

/**
 * Save a quote request. Order: honeypot, Zod check, rate limits, then the create_enquiry function.
 * Nothing here logs a phone number: failures log only an error code.
 */
export async function submitEnquiry(input: unknown): Promise<SubmitResult> {
  // Honeypot: a bot filled the hidden field. Say "saved", save nothing.
  if (typeof input === "object" && input && typeof (input as { website?: unknown }).website === "string" && (input as { website: string }).website.trim() !== "") {
    return { ok: true, ref: null };
  }

  const parsed = enquirySchema.safeParse(input);
  if (!parsed.success) {
    const errors: FieldErrors = {};
    for (const i of parsed.error.issues) errors[String(i.path[0] ?? "form")] ??= i.message;
    return { ok: false, kind: "invalid", errors };
  }
  const d = parsed.data;

  try {
    // A logged-in customer's id comes from the server session, never from the form.
    const customerId = await sessionUserId();
    const db = createAdminSupabase();
    const [byPhone, byIp] = await Promise.all([
      db.rpc("use_limit", { p_key: `enquiry:phone:${hash(d.phone)}`, p_max: 5, p_seconds: HOUR }),
      db.rpc("use_limit", { p_key: `enquiry:ip:${hash(await clientIp())}`, p_max: 20, p_seconds: HOUR }),
    ]);
    if (byPhone.error || byIp.error) {
      console.error(`[enquiry] limit check failed: ${byPhone.error?.code ?? byIp.error?.code ?? "unknown"}`);
      return { ok: false, kind: "failed" };
    }
    if (!byPhone.data || !byIp.data) return { ok: false, kind: "limit" };

    const { data, error } = await db.rpc("create_enquiry", {
      p: {
        request_id: d.requestId,
        source: "list",
        buyer: d.buyer,
        full_name: d.fullName,
        phone: d.phone,
        email: d.email || null,
        business_name: d.buyer === "business" ? d.businessName || null : null,
        city: d.city,
        state: d.state,
        needed_by: d.neededBy || null,
        message: d.note || null,
      },
      p_items: d.items.map((i) => ({ slug: i.slug, product_name: i.name, quantity: i.quantity, unit: i.unit })),
      p_customer: customerId,
    });
    if (error || !data) {
      console.error(`[enquiry] save failed: ${error?.code ?? "no reference"}`);
      return { ok: false, kind: "failed" };
    }
    return { ok: true, ref: data };
  } catch (err) {
    console.error(`[enquiry] save failed: ${err instanceof Error ? err.name : "unknown"}`);
    return { ok: false, kind: "failed" };
  }
}
