import "server-only";
import type { DivisionRow, ProductImageRow, ProductRow } from "@/lib/supabase/database.types";
import type { Db, Result } from "./queries";

export type ProductListRow = Pick<ProductRow, "id" | "slug" | "name_en" | "name_hi" | "division_id" | "product_type" | "is_visible" | "is_featured" | "sort">;
export type ProductListParams = { q: string; division: string; shown: "" | "visible" | "hidden" };

function fail(where: string, error: { code?: string } | null): { ok: false } {
  console.error(`[admin] ${where} failed: ${error?.code ?? "unknown"}`);
  return { ok: false };
}

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export function parseProductParams(raw: Record<string, string | string[] | undefined>): ProductListParams {
  const shown = first(raw.shown);
  return {
    q: first(raw.q).trim().slice(0, 80),
    division: first(raw.division).trim().slice(0, 40),
    shown: shown === "visible" || shown === "hidden" ? shown : "",
  };
}

export async function listDivisionsAdmin(db: Db): Promise<Result<DivisionRow[]>> {
  const { data, error } = await db.from("divisions").select("*").order("sort");
  return error ? fail("divisions", error) : { ok: true, data: data ?? [] };
}

/** Staff see hidden products too (row level security allows staff to read every row). */
export async function listProductsAdmin(db: Db, p: ProductListParams): Promise<Result<ProductListRow[]>> {
  let q = db.from("products").select("id, slug, name_en, name_hi, division_id, product_type, is_visible, is_featured, sort");
  const text = p.q.replace(/[,()%*\\"]/g, " ").replace(/\s+/g, " ").trim();
  for (const t of text.split(" ").filter(Boolean)) {
    q = q.or(`name_en.ilike.%${t}%,name_hi.ilike.%${t}%,search_words.ilike.%${t}%,slug.ilike.%${t}%`);
  }
  if (p.division) q = q.eq("division_id", p.division);
  if (p.shown) q = q.eq("is_visible", p.shown === "visible");
  const { data, error } = await q.order("division_id").order("sort").limit(300);
  return error ? fail("products list", error) : { ok: true, data: data ?? [] };
}

export async function getProductAdmin(db: Db, id: string): Promise<Result<{ product: ProductRow; images: ProductImageRow[] } | null>> {
  const product = await db.from("products").select("*").eq("id", id).maybeSingle();
  if (product.error) return fail("product", product.error);
  if (!product.data) return { ok: true, data: null };
  const images = await db.from("product_images").select("*").eq("product_id", id).order("sort").order("id");
  if (images.error) return fail("product images", images.error);
  return { ok: true, data: { product: product.data, images: images.data ?? [] } };
}

export async function listProductTypes(db: Db): Promise<string[]> {
  const { data } = await db.from("products").select("product_type");
  return [...new Set((data ?? []).map((r) => r.product_type).filter(Boolean))].sort();
}
