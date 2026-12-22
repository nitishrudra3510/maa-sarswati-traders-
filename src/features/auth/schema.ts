import { z } from "zod";
import { normalizePhone } from "@/features/enquiry/schema";

/** One set of rules for the browser and the server. The server runs them again before anything is saved. */

export const ACCOUNT_TYPES = [
  { value: "business", label: "Business", hint: "Shop, mill, contractor or company" },
  { value: "home", label: "Home", hint: "For my house or family" },
  { value: "farmer", label: "Farmer", hint: "I grow and sell crops" },
  // The database calls this type "partner".
  { value: "partner", label: "Dealer", hint: "I buy and resell" },
] as const;
export type AccountType = (typeof ACCOUNT_TYPES)[number]["value"];

export const LANGUAGES = [
  { value: "en", label: "English" },
  { value: "hi", label: "हिन्दी" },
] as const;

export const STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana",
  "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
  "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana",
  "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal", "Andaman and Nicobar Islands", "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry",
] as const;

export const PASSWORD_MIN = 10;
// Supabase hashes only the first 72 bytes, so a longer password would not be fully checked.
export const PASSWORD_MAX = 72;

const text = (max: number) => z.string().trim().max(max, `Use ${max} letters or fewer`);
const emailField = z.string().trim().toLowerCase().min(1, "Enter your email address").pipe(z.email("Enter a valid email address").max(160));
const passwordField = z
  .string()
  .min(PASSWORD_MIN, `Use at least ${PASSWORD_MIN} characters`)
  .max(PASSWORD_MAX, `Use ${PASSWORD_MAX} characters or fewer`);

export const signupSchema = z.object({
  accountType: z.enum(["business", "home", "farmer", "partner"], { error: "Choose the account type" }),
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
  email: emailField,
  password: passwordField,
  businessName: text(160),
  city: text(80).min(2, "Enter your village or city"),
  district: text(80).min(2, "Enter your district"),
  state: z.enum(STATES, { error: "Choose your state" }),
  pin: z.string().trim().regex(/^[1-9]\d{5}$/, "Enter a 6 digit PIN code"),
  language: z.enum(["en", "hi"], { error: "Choose a language" }),
  whatsappOk: z.boolean(),
  /** Honeypot: people never see it, bots fill it. */
  website: z.string().max(200),
});
export type SignupInput = z.input<typeof signupSchema>;
export type SignupData = z.output<typeof signupSchema>;
export type FieldErrors = Partial<Record<string, string>>;

export const SIGNUP_STEPS = [
  { id: "type", label: "Account type", fields: ["accountType"] },
  { id: "you", label: "Your details", fields: ["fullName", "phone", "email", "password", "businessName"] },
  { id: "place", label: "Your place", fields: ["city", "district", "state", "pin", "language"] },
] as const;

export const needsBusinessName = (t: unknown) => t === "business" || t === "partner";

/** All problems by field name, first message each. Empty object means the data is good. */
export function signupErrors(input: unknown): FieldErrors {
  const out: FieldErrors = {};
  const r = signupSchema.safeParse(input);
  if (!r.success) for (const i of r.error.issues) out[String(i.path[0])] ??= i.message;
  const o = (input ?? {}) as Record<string, unknown>;
  if (needsBusinessName(o.accountType) && (typeof o.businessName !== "string" || o.businessName.trim().length < 2)) {
    out.businessName ??= "Enter your business name";
  }
  return out;
}

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Enter your password").max(200),
});

export const forgotSchema = z.object({ email: emailField });

export const resetSchema = z
  .object({ password: passwordField, confirm: z.string() })
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "The two passwords are not the same" });
