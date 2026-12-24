import { z } from "zod";
import { PASSWORD_MAX, PASSWORD_MIN, STATES } from "@/features/auth/schema";

/** Browser and server use the same rules. Phone, email and account type are not here: the person cannot change them. */
const text = (max: number) => z.string().trim().max(max, `Use ${max} letters or fewer`);

export const profileSchema = z.object({
  fullName: text(120).min(2, "Enter your name"),
  businessName: text(160),
  city: text(80).min(2, "Enter your village or city"),
  district: text(80).min(2, "Enter your district"),
  state: z.enum(STATES, { error: "Choose your state" }),
  pin: z.string().trim().regex(/^[1-9]\d{5}$/, "Enter a 6 digit PIN code"),
  language: z.enum(["en", "hi"], { error: "Choose a language" }),
  whatsappOk: z.boolean(),
});
export type ProfileInput = z.input<typeof profileSchema>;

export const passwordChangeSchema = z
  .object({
    current: z.string().min(1, "Enter your current password").max(200),
    password: z.string().min(PASSWORD_MIN, `Use at least ${PASSWORD_MIN} characters`).max(PASSWORD_MAX, `Use ${PASSWORD_MAX} characters or fewer`),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "The two passwords are not the same" });
