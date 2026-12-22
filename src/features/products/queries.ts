import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import type { Database, DivisionRow, ProductRow } from "@/lib/supabase/database.types";
import { publicSupabaseEnv } from "@/lib/supabase/env";

export type Product = ProductRow;
export type Division = DivisionRow;

/** Every query returns this, so a page can show a fallback instead of crashing. */
export type QueryResult<T> = { ok: true; data: T } | { ok: false; error: string };

/** Cookie-free client, so cached pages stay cacheable. Visitors only see what row level security allows. */
function publicClient() {
  const env = publicSupabaseEnv();
  if (!env) throw new Error("Supabase public settings are missing.");
  return createClient<Database>(env.url, env.key, { auth: { persistSession: false, autoRefreshToken: false } });
}

async function safe<T>(label: string, run: () => Promise<T>): Promise<QueryResult<T>> {
  try {
    return { ok: true, data: await run() };
  } catch (err) {
    const error = err instanceof Error ? err.message : "Unknown error";
    console.error(`[products] ${label} failed: ${error}`);
    return { ok: false, error };
  }
}

// "use cache" keeps results for 5 minutes. A thrown error is never cached, so a failed read is retried.
async function cachedProducts(divisionId: string | null) {
  "use cache";
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
  cacheTag("products");
  let q = publicClient().from("products").select("*").eq("is_visible", true).order("sort");
  if (divisionId) q = q.eq("division_id", divisionId);
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  return data;
}

async function cachedProduct(slug: string) {
  "use cache";
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
  cacheTag("products");
  const { data, error } = await publicClient().from("products").select("*").eq("slug", slug).eq("is_visible", true).maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

async function cachedDivisions() {
  "use cache";
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
  cacheTag("products");
  const { data, error } = await publicClient().from("divisions").select("*").order("sort");
  if (error) throw new Error(error.message);
  return data;
}

/** Visible products, in shop order. Optionally only one division. */
export function listProducts(divisionId?: string): Promise<QueryResult<Product[]>> {
  return safe("listProducts", () => cachedProducts(divisionId ?? null));
}

/** One visible product by slug. `data` is null when there is no such product. */
export function getProductBySlug(slug: string): Promise<QueryResult<Product | null>> {
  return safe("getProductBySlug", () => cachedProduct(slug));
}

export function listDivisions(): Promise<QueryResult<Division[]>> {
  return safe("listDivisions", () => cachedDivisions());
}
