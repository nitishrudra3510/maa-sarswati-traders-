"use server";

import { redirect } from "next/navigation";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { createServerSupabase } from "@/lib/supabase/server";
import { safeNext } from "@/lib/safe-redirect";
import { forgotSchema, loginSchema, resetSchema, signupErrors, signupSchema, type FieldErrors, type SignupInput } from "./schema";
import { ipKey, landingFor, siteUrl, takeLimits, valueKey } from "./server";

const HOUR = 3600;
const QUARTER = 15 * 60;

/* ------------------------------------------------------------------ sign up */

export type SignupResult =
  | { ok: true; state: "signed-in" | "check-email" }
  | { ok: false; kind: "invalid"; errors: FieldErrors }
  | { ok: false; kind: "limit" | "failed" | "email-failed" };

/**
 * Create the account with the visitor's own client, then (only for the user just created) save the
 * account type, phone and address with the admin client. Role and approval are never read from the form.
 */
export async function signup(input: SignupInput): Promise<SignupResult> {
  const errors = signupErrors(input);
  if (Object.keys(errors).length > 0) return { ok: false, kind: "invalid", errors };
  const parsed = signupSchema.parse(input);

  // A bot that fills the hidden field gets the normal screen and nothing is created.
  if (parsed.website) return { ok: true, state: "check-email" };

  const limit = await takeLimits([
    { key: await ipKey("signup"), max: 10, seconds: HOUR },
    { key: valueKey("signup:phone", parsed.phone), max: 5, seconds: HOUR },
    { key: valueKey("signup:email", parsed.email), max: 5, seconds: HOUR },
  ]);
  if (limit === "blocked") return { ok: false, kind: "limit" };
  if (limit === "error") return { ok: false, kind: "failed" };

  const supabase = await createServerSupabase();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.email,
    password: parsed.password,
    options: { emailRedirectTo: `${await siteUrl()}/auth/confirm?next=/account` },
  });

  if (error) {
    if (error.code === "user_already_exists" || error.code === "email_exists") return { ok: true, state: "check-email" };
    if (error.code === "weak_password") return { ok: false, kind: "invalid", errors: { password: "Choose a stronger password. Avoid common words and numbers." } };
    if (error.code === "email_address_invalid") return { ok: false, kind: "invalid", errors: { email: "Enter a valid email address" } };
    if (error.code === "over_email_send_rate_limit") return { ok: false, kind: "email-failed" };
    console.error(`[signup] auth error: ${error.code ?? error.status ?? "unknown"}`);
    return { ok: false, kind: "failed" };
  }

  const user = data.user;
  // With "Confirm email" on, an email that already exists comes back as a user without identities.
  // That is not a new account, so nothing is written to it.
  const isNew = !!user && (user.identities?.length ?? 0) > 0;
  if (!user || !isNew) return { ok: true, state: "check-email" };

  const db = createAdminSupabase();
  const { error: saveError } = await db
    .from("profiles")
    .update({
      account_type: parsed.accountType,
      full_name: parsed.fullName,
      phone: parsed.phone,
      business_name: parsed.businessName || null,
      village: parsed.city,
      district: parsed.district,
      state: parsed.state,
      pin: parsed.pin,
      language: parsed.language,
      whatsapp_ok: parsed.whatsappOk,
    })
    // Only the row of this new user, still empty and still a customer, created a moment ago.
    .eq("id", user.id)
    .eq("role", "customer")
    .eq("full_name", "")
    .gte("created_at", new Date(Date.now() - 10 * 60_000).toISOString());
  if (saveError) console.error(`[signup] profile save failed: ${saveError.code ?? "unknown"}`);

  return { ok: true, state: data.session ? "signed-in" : "check-email" };
}

/* ------------------------------------------------------------------ log in */

export type LoginState = { error?: string; emailError?: string; passwordError?: string; email?: string };

// One text for a wrong email and a wrong password.
const WRONG = "The email or password is not correct.";

export async function login(_prev: LoginState, form: FormData): Promise<LoginState> {
  const rawEmail = typeof form.get("email") === "string" ? (form.get("email") as string) : "";
  const parsed = loginSchema.safeParse({ email: rawEmail, password: form.get("password") });
  if (!parsed.success) {
    const errs: LoginState = { email: rawEmail };
    for (const i of parsed.error.issues) {
      if (i.path[0] === "email") errs.emailError ??= i.message;
      else errs.passwordError ??= i.message;
    }
    return errs;
  }
  const { email, password } = parsed.data;

  // Same counters as the admin login, so the two pages cannot be used to double the tries.
  const limit = await takeLimits([
    { key: await ipKey("login"), max: 30, seconds: QUARTER },
    { key: valueKey("login:email", email), max: 8, seconds: QUARTER },
  ]);
  if (limit === "blocked") return { error: "Too many tries. Wait 15 minutes and try again.", email };
  if (limit === "error") return { error: "Log in is not working now. Try again in a few minutes.", email };

  const supabase = await createServerSupabase();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error?.code === "email_not_confirmed") {
    // Supabase says this only when the password was right.
    return { error: "Please confirm your email first. We sent you a link when you signed up.", email };
  }
  if (error || !data.user) return { error: WRONG, email };

  redirect(await landingFor(data.user.id, form.get("next")));
}

export async function logout() {
  const supabase = await createServerSupabase();
  await supabase.auth.signOut();
  redirect("/");
}

/* ------------------------------------------------------------------ forgot and reset */

export type ForgotState = { done?: boolean; error?: string; emailError?: string; email?: string };

/** The answer is the same for every email, so nobody can learn who has an account. */
export async function forgotPassword(_prev: ForgotState, form: FormData): Promise<ForgotState> {
  const rawEmail = typeof form.get("email") === "string" ? (form.get("email") as string) : "";
  const parsed = forgotSchema.safeParse({ email: rawEmail });
  if (!parsed.success) return { emailError: parsed.error.issues[0]?.message, email: rawEmail };
  const { email } = parsed.data;
  if (form.get("website")) return { done: true, email };

  const limit = await takeLimits([
    { key: await ipKey("forgot"), max: 10, seconds: HOUR },
    { key: valueKey("forgot:email", email), max: 3, seconds: HOUR },
  ]);
  if (limit === "blocked") return { error: "Too many tries. Wait an hour and try again.", email };
  if (limit === "error") return { error: "This is not working now. Try again in a few minutes.", email };

  const supabase = await createServerSupabase();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${await siteUrl()}/auth/confirm?next=/reset-password`,
  });
  // Log the reason, show the same screen.
  if (error) console.error(`[forgot] auth error: ${error.code ?? error.status ?? "unknown"}`);
  return { done: true, email };
}

export type ResetState = { error?: string; passwordError?: string; confirmError?: string };

export async function resetPassword(_prev: ResetState, form: FormData): Promise<ResetState> {
  const parsed = resetSchema.safeParse({ password: form.get("password"), confirm: form.get("confirm") });
  if (!parsed.success) {
    const errs: ResetState = {};
    for (const i of parsed.error.issues) {
      if (i.path[0] === "confirm") errs.confirmError ??= i.message;
      else errs.passwordError ??= i.message;
    }
    return errs;
  }
  const supabase = await createServerSupabase();
  const { data: who } = await supabase.auth.getUser();
  if (!who.user) return { error: "This link has expired. Ask for a new one." };

  const limit = await takeLimits([{ key: valueKey("reset:user", who.user.id), max: 10, seconds: HOUR }]);
  if (limit !== "ok") return { error: "Too many tries. Wait an hour and try again." };

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) {
    if (error.code === "weak_password") return { passwordError: "Choose a stronger password. Avoid common words and numbers." };
    if (error.code === "same_password") return { passwordError: "Choose a password you have not used before." };
    console.error(`[reset] auth error: ${error.code ?? error.status ?? "unknown"}`);
    return { error: "We could not save the new password. Ask for a new link and try again." };
  }
  redirect(await landingFor(who.user.id, safeNext("/account")));
}
