"use server";

import { revalidatePath } from "next/cache";
import { ipKey, takeLimits, valueKey } from "@/features/auth/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { passwordChangeSchema, profileSchema } from "./schema";

export type ProfileState = { ok?: boolean; error?: string; errors?: Record<string, string> };
export type PasswordState = { ok?: boolean; error?: string; errors?: Record<string, string> };

/**
 * Save the signed-in person's own details. Only the columns the database allows a customer to change
 * are sent, with the person's own client, so role, approval, phone and account type cannot be touched.
 */
export async function saveProfile(_prev: ProfileState, form: FormData): Promise<ProfileState> {
  const db = await createServerSupabase();
  const { data } = await db.auth.getUser();
  if (!data.user) return { error: "Please log in again." };

  const parsed = profileSchema.safeParse({
    fullName: form.get("fullName"),
    businessName: form.get("businessName") ?? "",
    city: form.get("city"),
    district: form.get("district"),
    state: form.get("state"),
    pin: form.get("pin"),
    language: form.get("language"),
    whatsappOk: form.get("whatsappOk") === "on",
  });
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const i of parsed.error.issues) errors[String(i.path[0])] ??= i.message;
    return { errors };
  }
  const p = parsed.data;
  const { error } = await db
    .from("profiles")
    .update({
      full_name: p.fullName,
      business_name: p.businessName || null,
      village: p.city,
      district: p.district,
      state: p.state,
      pin: p.pin,
      language: p.language,
      whatsapp_ok: p.whatsappOk,
    })
    .eq("id", data.user.id);
  if (error) {
    console.error(`[profile] save failed: ${error.code ?? "unknown"}`);
    return { error: "We could not save your details. Please try again." };
  }
  revalidatePath("/account", "layout");
  return { ok: true };
}

/** Change the password: the current one is checked first, and tries are counted. */
export async function changePassword(_prev: PasswordState, form: FormData): Promise<PasswordState> {
  const parsed = passwordChangeSchema.safeParse({ current: form.get("current"), password: form.get("password"), confirm: form.get("confirm") });
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const i of parsed.error.issues) errors[String(i.path[0])] ??= i.message;
    return { errors };
  }
  const db = await createServerSupabase();
  const { data } = await db.auth.getUser();
  const user = data.user;
  if (!user?.email) return { error: "Please log in again." };

  const limit = await takeLimits([
    { key: valueKey("pwchange:user", user.id), max: 8, seconds: 15 * 60 },
    { key: await ipKey("pwchange"), max: 30, seconds: 15 * 60 },
  ]);
  if (limit === "blocked") return { error: "Too many tries. Wait 15 minutes and try again." };
  if (limit === "error") return { error: "This is not working now. Try again in a few minutes." };

  const check = await db.auth.signInWithPassword({ email: user.email, password: parsed.data.current });
  if (check.error) return { errors: { current: "The current password is not correct." } };

  const { error } = await db.auth.updateUser({ password: parsed.data.password });
  if (error) {
    if (error.code === "weak_password") return { errors: { password: "Choose a stronger password. Avoid common words and numbers." } };
    if (error.code === "same_password") return { errors: { password: "Choose a password you have not used before." } };
    console.error(`[pwchange] auth error: ${error.code ?? error.status ?? "unknown"}`);
    return { error: "We could not save the new password. Please try again." };
  }
  return { ok: true };
}
