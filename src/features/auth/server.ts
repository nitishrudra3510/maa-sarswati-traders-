import "server-only";
import { headers } from "next/headers";
import { hashKey, clientIp } from "@/lib/request";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { createServerSupabase } from "@/lib/supabase/server";
import { safeNext } from "@/lib/safe-redirect";

/** Where a person lands after signing in: staff go to admin, customers to the safe `next` path or /account. */
export async function landingFor(userId: string, next?: unknown) {
  const supabase = await createServerSupabase();
  const { data } = await supabase.from("profiles").select("role").eq("id", userId).maybeSingle();
  const isStaff = data?.role === "staff" || data?.role === "owner";
  if (isStaff) {
    const n = safeNext(next, "/admin");
    return n.startsWith("/admin") ? n : "/admin";
  }
  const n = safeNext(next, "/account");
  // a customer sent to /admin just lands on /account
  return n.startsWith("/admin") ? "/account" : n;
}

export type Limit = { key: string; max: number; seconds: number };
export type LimitResult = "ok" | "blocked" | "error";

/** Count every try with use_limit. Keys are HMAC hashes, so no raw email, phone or IP is stored. */
export async function takeLimits(limits: Limit[]): Promise<LimitResult> {
  try {
    const db = createAdminSupabase();
    const results = await Promise.all(limits.map((l) => db.rpc("use_limit", { p_key: l.key, p_max: l.max, p_seconds: l.seconds })));
    const failed = results.find((r) => r.error);
    if (failed) {
      console.error(`[auth] limit check failed: ${failed.error?.code ?? "unknown"}`);
      return "error";
    }
    return results.every((r) => r.data) ? "ok" : "blocked";
  } catch (err) {
    console.error(`[auth] limit check failed: ${err instanceof Error ? err.name : "unknown"}`);
    return "error";
  }
}

export const ipKey = async (prefix: string) => `${prefix}:ip:${hashKey(await clientIp())}`;
export const valueKey = (prefix: string, value: string) => `${prefix}:${hashKey(value)}`;

/** Public address of this site, for the links in emails. */
export async function siteUrl() {
  const fixed = process.env.NEXT_PUBLIC_SITE_URL;
  if (fixed) return fixed.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  return `${h.get("x-forwarded-proto") ?? "http"}://${host}`;
}
