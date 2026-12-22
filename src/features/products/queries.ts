import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import type { Database, DivisionRow, ProductRow } from "@/lib/supabase/database.types";
import { publicSupabaseEnv } from "@/lib/supabase/env";
import { searchTokens, unitName, unitOrder, type FacetRow, type ProductFilters, type Universe } from "./filters";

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

// ---------- /products: search and filters, done in the database ----------
/** Every visible product's filter fields, plus the option lists built from them. */
export async function listFacets(): Promise<QueryResult<{ rows: (FacetRow & { name: string })[]; universe: Universe }>> {
  const [products, divisions] = await Promise.all([listProducts(), listDivisions()]);
  if (!products.ok) return products;
  if (!divisions.ok) return divisions;
  const rows = products.data.map((p) => ({ id: p.id, division: p.division_id, type: p.product_type, units: p.units, name: p.name_en }));
  const types = [...new Set(products.data.map((p) => p.product_type).filter(Boolean))];
  const units = [...new Set(products.data.flatMap((p) => p.units))];
  const universe: Universe = {
    division: divisions.data.map((d) => ({ value: d.id, label: d.name_en })),
    type: types.map((t) => ({ value: t, label: t })),
    unit: units.sort((a, b) => unitOrder(a) - unitOrder(b)).map((u) => ({ value: u, label: unitName(u) })),
  };
  return { ok: true, data: { rows, universe } };
}

/** Each word must appear in the English name, the Hindi name or the search words. */
function withSearch<Q extends { or: (filter: string) => Q }>(query: Q, q: string): Q {
  let out = query;
  for (const t of searchTokens(q)) out = out.or(`name_en.ilike.%${t}%,name_hi.ilike.%${t}%,search_words.ilike.%${t}%`);
  return out;
}

async function runSearch(f: ProductFilters): Promise<Product[]> {
  let q = withSearch(publicClient().from("products").select("*").eq("is_visible", true), f.q);
  if (f.division.length) q = q.in("division_id", f.division);
  if (f.type.length) q = q.in("product_type", f.type);
  if (f.unit.length) q = q.overlaps("units", f.unit);
  q = f.sort === "name" ? q.order("name_en") : q.order("is_featured", { ascending: false }).order("sort");
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  return data;
}

async function cachedSearch(f: ProductFilters) {
  "use cache";
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
  cacheTag("products");
  return runSearch(f);
}

/** Products that match the search words only (no filters). Used for option counts. */
async function runMatchIds(q: string): Promise<string[]> {
  const { data, error } = await withSearch(publicClient().from("products").select("id").eq("is_visible", true), q);
  if (error) throw new Error(error.message);
  return data.map((r) => r.id);
}

/** Filtered, sorted products. Typed words are never cached, so visitors cannot fill the cache. */
export function searchProducts(f: ProductFilters): Promise<QueryResult<Product[]>> {
  return safe("searchProducts", () => (f.q ? runSearch(f) : cachedSearch(f)));
}

export function matchingIds(q: string): Promise<QueryResult<string[]>> {
  return safe("matchingIds", () => runMatchIds(q));
}
