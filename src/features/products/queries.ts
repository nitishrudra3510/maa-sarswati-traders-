import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import type { DivisionRow, ProductImageRow, ProductRow, RateRow } from "@/lib/supabase/database.types";
import { createPublicSupabase } from "@/lib/supabase/public";
import { searchTokens, unitName, unitOrder, type FacetRow, type ProductFilters, type Universe } from "./filters";

export type Product = ProductRow;
export type Division = DivisionRow;

/** Every query returns this, so a page can show a fallback instead of crashing. */
export type QueryResult<T> = { ok: true; data: T } | { ok: false; error: string };

const publicClient = createPublicSupabase;

// Last good answer for each read, kept in memory. If Supabase is slow or down and the page cache has expired,
// visitors still see the products from the last time it worked.
const lastGood = new Map<string, unknown>();

async function safe<T>(label: string, run: () => Promise<T>, key?: string): Promise<QueryResult<T>> {
  try {
    const data = await run();
    if (key) lastGood.set(key, data);
    return { ok: true, data };
  } catch (err) {
    // Next.js uses errors to stop a prerender (for example "fetch() rejects when the prerender is
    // complete"). They are not failed reads: pass them on, so they are never turned into an error
    // page that could be saved in the page cache.
    unstable_rethrow(err);
    const error = err instanceof Error ? err.message : "Unknown error";
    console.error(`[products] ${label} failed: ${error}`);
    if (key && lastGood.has(key)) return { ok: true, data: lastGood.get(key) as T };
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
  return safe("listProducts", () => cachedProducts(divisionId ?? null), `listProducts:${divisionId ?? ""}`);
}

/** One visible product by slug. `data` is null when there is no such product. */
export function getProductBySlug(slug: string): Promise<QueryResult<Product | null>> {
  return safe("getProductBySlug", () => cachedProduct(slug), `product:${slug}`);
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
  // Typed words are never cached, so this read must happen at request time, never in a prerender.
  return safe("searchProducts", async () => {
    if (!f.q) return cachedSearch(f);
    await connection();
    return runSearch(f);
  }, f.q ? undefined : `search:${JSON.stringify(f)}`);
}

export function matchingIds(q: string): Promise<QueryResult<string[]>> {
  return safe("matchingIds", async () => {
    await connection();
    return runMatchIds(q);
  });
}

// ---------- /products/[slug] ----------
async function cachedExtras(productId: string) {
  "use cache";
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
  cacheTag("products");
  const db = publicClient();
  const [images, rates] = await Promise.all([
    db.from("product_images").select("*").eq("product_id", productId).order("sort"),
    db.from("rates").select("*").eq("product_id", productId).eq("is_published", true).order("unit"),
  ]);
  if (images.error) throw new Error(images.error.message);
  if (rates.error) throw new Error(rates.error.message);
  return { images: images.data as ProductImageRow[], rates: rates.data as RateRow[] };
}

/** Photos and published rates of one product. Empty lists when the database has none. */
export function getProductExtras(productId: string): Promise<QueryResult<{ images: ProductImageRow[]; rates: RateRow[] }>> {
  return safe("getProductExtras", () => cachedExtras(productId), `extras:${productId}`);
}

/** Up to `limit` other visible products from the same division, in shop order. */
export async function listRelated(product: Product, limit = 4): Promise<QueryResult<Product[]>> {
  const res = await listProducts(product.division_id);
  if (!res.ok) return res;
  return { ok: true, data: res.data.filter((p) => p.id !== product.id).slice(0, limit) };
}
