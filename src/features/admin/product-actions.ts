"use server";

import { randomBytes } from "node:crypto";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireStaff } from "@/lib/auth";
import { toWebp } from "./images";
import { MAX_PHOTO_BYTES, MAX_PHOTOS, parseProductForm, slugify, type FieldErrors } from "./product-schema";

/*
  Every action here calls requireStaff() first, on the server. Everything uses the signed-in
  user's own client: row level security applies, and change_log records who made the change.
  Products are never deleted: staff hide them.
*/

export type ProductFormState = { errors: FieldErrors; saved: number; message?: string };

const id = z.uuid();
const text = (v: FormDataEntryValue | null) => (typeof v === "string" ? v : "");
const BUCKET = "products";

function logFail(where: string, code?: string) {
  console.error(`[admin] ${where} failed: ${code ?? "unknown"}`);
}

/** Public pages read the "products" cache: expire it so the change shows straight away. */
function refreshPublic() {
  updateTag("products");
}

async function freeSlug(db: Awaited<ReturnType<typeof requireStaff>>["db"], base: string) {
  const { data } = await db.from("products").select("slug").like("slug", `${base}%`);
  const taken = new Set((data ?? []).map((r) => r.slug));
  if (!taken.has(base)) return base;
  for (let n = 2; n < 100; n++) if (!taken.has(`${base}-${n}`)) return `${base}-${n}`;
  return `${base}-${randomBytes(3).toString("hex")}`;
}

/** Add or edit a product. The web address is made only for a new product and never changes after. */
export async function saveProduct(_prev: ProductFormState, form: FormData): Promise<ProductFormState> {
  const { db } = await requireStaff();
  const rawId = text(form.get("id"));
  const productId = rawId === "" ? null : id.safeParse(rawId).data ?? null;
  if (rawId !== "" && !productId) return { errors: {}, saved: _prev.saved, message: "This product could not be found." };

  const parsed = parseProductForm(form);
  if (!parsed.ok) return { errors: parsed.errors, saved: _prev.saved, message: "Some answers need fixing. See the messages next to them." };
  const input = parsed.data;

  const division = await db.from("divisions").select("id").eq("id", input.division_id).maybeSingle();
  if (!division.data) return { errors: { division_id: "Choose a division from the list" }, saved: _prev.saved };

  if (productId) {
    const { data, error } = await db.from("products").update(input).eq("id", productId).select("id");
    if (error || !data?.length) {
      logFail("product update", error?.code);
      return { errors: {}, saved: _prev.saved, message: "Could not save. Please try again." };
    }
    refreshPublic();
    return { errors: {}, saved: _prev.saved + 1, message: "Saved." };
  }

  const base = slugify(input.name_en);
  if (!base) return { errors: { name_en: "Use letters or numbers in the English name" }, saved: _prev.saved };
  const slug = await freeSlug(db, base);
  const { data, error } = await db.from("products").insert({ ...input, slug }).select("id").single();
  if (error || !data) {
    logFail("product insert", error?.code);
    return { errors: {}, saved: _prev.saved, message: "Could not save. Please try again." };
  }
  refreshPublic();
  redirect(`/admin/products/${data.id}?saved=1`);
}

// ---------- photos ----------
/** `file` (the picture's name) and `code` (a storage status code) are shown so the admin knows which photo failed and why. */
function photoBack(productId: string, key: "photo" | "photo_error", value: string, extra?: { file?: string; code?: string | number }): never {
  const q = new URLSearchParams({ [key]: value });
  const file = extra?.file?.replace(/[\u0000-\u001f]/g, "").slice(0, 60);
  if (file) q.set("f", file);
  if (extra?.code !== undefined && /^\d{3}$/.test(String(extra.code))) q.set("c", String(extra.code));
  redirect(`/admin/products/${productId}?${q.toString()}#photos`);
}

export async function uploadPhoto(form: FormData) {
  const { db } = await requireStaff();
  const parsedId = id.safeParse(text(form.get("product_id")));
  if (!parsedId.success) redirect("/admin/products");
  const productId = parsedId.data;

  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) photoBack(productId, "photo_error", "file");
  const alt = z.string().trim().min(3).max(160).safeParse(text(form.get("alt")));
  if (!alt.success) photoBack(productId, "photo_error", "alt", { file: file.name });
  if (file.size > MAX_PHOTO_BYTES) photoBack(productId, "photo_error", "size", { file: file.name });

  const product = await db.from("products").select("id").eq("id", productId).maybeSingle();
  if (!product.data) redirect("/admin/products");
  const existing = await db.from("product_images").select("sort").eq("product_id", productId).order("sort", { ascending: false });
  if (existing.error) {
    logFail("photo count", existing.error.code);
    photoBack(productId, "photo_error", "save");
  }
  if ((existing.data?.length ?? 0) >= MAX_PHOTOS) photoBack(productId, "photo_error", "limit", { file: file.name });

  // The real file type is read from the bytes. The name and the browser's type are ignored.
  const webp = await toWebp(Buffer.from(await file.arrayBuffer()));
  if (!webp) photoBack(productId, "photo_error", "type", { file: file.name });

  const path = `${productId}/${randomBytes(16).toString("hex")}.webp`;
  const up = await db.storage.from(BUCKET).upload(path, webp, { contentType: "image/webp", cacheControl: "31536000", upsert: false });
  if (up.error) {
    const e = up.error as { name?: string; message?: string; statusCode?: string | number; status?: number };
    console.error(`[admin] photo upload failed: status ${e.statusCode ?? e.status ?? "?"} ${e.name ?? ""}: ${e.message ?? ""} (${webp.length} bytes)`);
    photoBack(productId, "photo_error", "storage", { file: file.name, code: e.statusCode ?? e.status });
  }
  const next = (existing.data?.[0]?.sort ?? -1) + 1;
  const row = await db.from("product_images").insert({ product_id: productId, path, alt: alt.data, sort: next });
  if (row.error) {
    logFail("photo row", row.error.code);
    // No file without its row: take the file back out.
    const undo = await db.storage.from(BUCKET).remove([path]);
    if (undo.error) logFail("photo undo", undo.error.name);
    photoBack(productId, "photo_error", "save", { file: file.name });
  }
  refreshPublic();
  photoBack(productId, "photo", "added");
}

async function imageFrom(db: Awaited<ReturnType<typeof requireStaff>>["db"], form: FormData) {
  const imageId = id.safeParse(text(form.get("image_id")));
  if (!imageId.success) redirect("/admin/products");
  const { data } = await db.from("product_images").select("*").eq("id", imageId.data).maybeSingle();
  if (!data) redirect("/admin/products");
  return data;
}

export async function savePhotoAlt(form: FormData) {
  const { db } = await requireStaff();
  const img = await imageFrom(db, form);
  const alt = z.string().trim().min(3).max(160).safeParse(text(form.get("alt")));
  if (!alt.success) photoBack(img.product_id, "photo_error", "alt");
  const { data, error } = await db.from("product_images").update({ alt: alt.data }).eq("id", img.id).select("id");
  if (error || !data?.length) {
    logFail("photo alt", error?.code);
    photoBack(img.product_id, "photo_error", "save");
  }
  refreshPublic();
  photoBack(img.product_id, "photo", "alt");
}

export async function movePhoto(form: FormData) {
  const { db } = await requireStaff();
  const img = await imageFrom(db, form);
  const dir = text(form.get("dir")) === "up" ? -1 : 1;
  const all = await db.from("product_images").select("id, sort").eq("product_id", img.product_id).order("sort").order("id");
  if (all.error || !all.data) {
    logFail("photo order read", all.error?.code);
    photoBack(img.product_id, "photo_error", "save");
  }
  const list = all.data;
  const at = list.findIndex((r) => r.id === img.id);
  const to = at + dir;
  if (at >= 0 && to >= 0 && to < list.length) {
    [list[at], list[to]] = [list[to]!, list[at]!];
    // Write a clean 0..n order, so equal numbers can never leave the order unclear.
    for (const [i, r] of list.entries()) {
      const res = await db.from("product_images").update({ sort: i }).eq("id", r.id).select("id");
      if (res.error || !res.data?.length) {
        logFail("photo order", res.error?.code);
        photoBack(img.product_id, "photo_error", "save");
      }
    }
  }
  refreshPublic();
  photoBack(img.product_id, "photo", "moved");
}

export async function deletePhoto(form: FormData) {
  const { db } = await requireStaff();
  const img = await imageFrom(db, form);
  const { data, error } = await db.from("product_images").delete().eq("id", img.id).select("id");
  if (error || !data?.length) {
    logFail("photo delete", error?.code);
    photoBack(img.product_id, "photo_error", "save");
  }
  let rm = await db.storage.from(BUCKET).remove([img.path]);
  if (rm.error) rm = await db.storage.from(BUCKET).remove([img.path]); // one retry, so no file is left without its row
  if (rm.error) logFail(`photo file delete (${img.path})`, rm.error.name);
  refreshPublic();
  photoBack(img.product_id, "photo", "deleted");
}
