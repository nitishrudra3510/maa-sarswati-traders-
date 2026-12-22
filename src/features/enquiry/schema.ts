import { z } from "zod";

/**
 * One schema for the quote form. The browser uses it to show errors beside each field;
 * the server action runs it again before anything is saved.
 */

/** "98765 43210", "+91 98765-43210", "09876543210" and "919876543210" all become "+919876543210". */
export function normalizePhone(raw: string): string | null {
  let d = raw.replace(/[\s\-()]/g, "");
  if (d.startsWith("+")) d = d.slice(1);
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  else if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? `+91${d}` : null;
}

/** Today in India, as YYYY-MM-DD. Same answer in the browser and on the server. */
export const todayIndia = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

const text = (max: number) => z.string().trim().max(max, `Use ${max} letters or fewer`);

export const itemSchema = z.object({
  slug: z.string().min(1).max(80),
  name: z.string().min(1).max(160),
  quantity: z.number({ error: "Enter a quantity" }).positive("Enter a quantity above 0").max(9_999_999, "That quantity is too large"),
  unit: z.string().min(1, "Choose a unit").max(20),
});

export const enquirySchema = z.object({
  /** Made once per form, so sending twice gives one enquiry. */
  requestId: z.uuid(),
  items: z.array(itemSchema).min(1, "Add at least one product").max(30, "A quote can have up to 30 products"),
  buyer: z.enum(["business", "home"], { error: "Choose business or home" }),
  fullName: text(120).min(2, "Enter your name"),
  phone: z
    .string()
    .trim()
    .min(1, "Enter your mobile number")
    .transform((v, ctx) => {
      const p = normalizePhone(v);
      if (!p) ctx.addIssue({ code: "custom", message: "Enter a 10 digit mobile number that starts with 6, 7, 8 or 9" });
      return p ?? "";
    }),
  email: z.union([z.literal(""), z.email("Enter a valid email, or leave it empty").max(160)]),
  businessName: text(160),
  city: text(80).min(2, "Enter your city or village"),
  state: text(60).min(2, "Enter your state"),
  neededBy: z
    .string()
    .refine((v) => v === "" || (/^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v))), "Choose a valid date")
    .refine((v) => v === "" || v >= todayIndia(), "Choose today or a later date"),
  note: text(1500),
  /** Honeypot: people never see it, bots fill it. */
  website: z.string().max(200),
});

export type EnquiryInput = z.input<typeof enquirySchema>;
export type EnquiryItem = z.infer<typeof itemSchema>;
export type FieldErrors = Partial<Record<string, string>>;

/** The form steps and the fields each one owns. */
export const STEPS = [
  { id: "products", label: "Products", fields: ["items"] },
  { id: "contact", label: "Contact", fields: ["buyer", "fullName", "phone", "email", "businessName"] },
  { id: "delivery", label: "Delivery", fields: ["city", "state", "neededBy", "note"] },
  { id: "review", label: "Review", fields: [] },
] as const;

/** First error message for each field. Item errors are reported on "items". */
export function fieldErrors(input: unknown): FieldErrors {
  const r = enquirySchema.safeParse(input);
  if (r.success) return {};
  const out: FieldErrors = {};
  for (const issue of r.error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}
