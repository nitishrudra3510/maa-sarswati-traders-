import { z } from "zod";

/** One schema for the browser (before sending) and the server (always). */
const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a colour code like #16306b");

export const productSchema = z.object({
  name_hi: z.string().trim().min(1, "Enter the Hindi name").max(80, "Use at most 80 characters"),
  name_en: z.string().trim().min(2, "Enter the English name").max(80, "Use at most 80 characters"),
  division_id: z.string().min(1, "Choose a division"),
  product_type: z.string().trim().max(60, "Use at most 60 characters"),
  summary: z.string().trim().max(300, "Use at most 300 characters"),
  description: z.string().trim().max(4000, "Use at most 4000 characters"),
  specs: z
    .array(
      z.object({
        label: z.string().trim().min(1, "Fill both the label and the value, or remove the row").max(60, "Label: at most 60 characters"),
        value: z.string().trim().min(1, "Fill both the label and the value, or remove the row").max(120, "Value: at most 120 characters"),
      }),
    )
    .max(20, "Use at most 20 rows"),
  units: z.array(z.string().trim().min(1).max(20, "Each unit: at most 20 characters")).min(1, "Add at least one unit, for example kg").max(10, "Use at most 10 units"),
  search_words: z.string().trim().max(300, "Use at most 300 characters"),
  tile_bg: hex,
  tile_ink: hex,
  is_featured: z.boolean(),
  is_visible: z.boolean(),
  sort: z.number().int("Use a whole number").min(0, "Use 0 or more").max(9999, "Use 9999 or less"),
});

export type ProductInput = z.infer<typeof productSchema>;
export type FieldErrors = Record<string, string>;

const str = (fd: FormData, k: string) => {
  const v = fd.get(k);
  return typeof v === "string" ? v : "";
};

/** Reads the product form (same field names on both sides). Empty spec rows are dropped. */
export function parseProductForm(fd: FormData): { ok: true; data: ProductInput } | { ok: false; errors: FieldErrors } {
  const labels = fd.getAll("spec_label").map((v) => (typeof v === "string" ? v : ""));
  const values = fd.getAll("spec_value").map((v) => (typeof v === "string" ? v : ""));
  const specs = labels
    .map((label, i) => ({ label, value: values[i] ?? "" }))
    .filter((r) => r.label.trim() !== "" || r.value.trim() !== "");
  const sortRaw = str(fd, "sort").trim();
  const raw = {
    name_hi: str(fd, "name_hi"),
    name_en: str(fd, "name_en"),
    division_id: str(fd, "division_id"),
    product_type: str(fd, "product_type"),
    summary: str(fd, "summary"),
    description: str(fd, "description"),
    specs,
    units: str(fd, "units").split(/[,\n]/).map((u) => u.trim()).filter(Boolean),
    search_words: str(fd, "search_words"),
    tile_bg: str(fd, "tile_bg").trim(),
    tile_ink: str(fd, "tile_ink").trim(),
    is_featured: fd.get("is_featured") === "on",
    is_visible: fd.get("is_visible") === "on",
    sort: sortRaw === "" ? 0 : Number(sortRaw),
  };
  const parsed = productSchema.safeParse(raw);
  if (parsed.success) return { ok: true, data: parsed.data };
  const errors: FieldErrors = {};
  for (const issue of parsed.error.issues) {
    const key = String(issue.path[0] ?? "form");
    errors[key] ??= Number.isNaN(raw.sort) && key === "sort" ? "Enter a number" : issue.message;
  }
  return { ok: false, errors };
}

/** Web address from the English name: "Moong Dal (Green)" -> "moong-dal-green". */
export function slugify(name: string) {
  return name
    .normalize("NFKD")
    .replace(/[^\x00-\x7F]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
}

export const MAX_PHOTOS = 5;
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
