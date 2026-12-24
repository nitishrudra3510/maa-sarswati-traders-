"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { hashKey, clientIp } from "@/lib/request";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { createServerSupabase } from "@/lib/supabase/server";

export type LoginState = { error?: string; emailError?: string; passwordError?: string; email?: string };

// One text for a wrong email, a wrong password, and a person who is not staff.
const WRONG = "The email or password is not correct.";
const WINDOW = 15 * 60;

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Enter your email address.")),
  password: z.string().min(1, "Enter your password.").max(200),
});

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

  // Limit tries by IP and by email. use_limit counts every try, right or wrong.
  try {
    const db = createAdminSupabase();
    const [byIp, byEmail] = await Promise.all([
      db.rpc("use_limit", { p_key: `login:ip:${hashKey(await clientIp())}`, p_max: 30, p_seconds: WINDOW }),
      db.rpc("use_limit", { p_key: `login:email:${hashKey(email)}`, p_max: 8, p_seconds: WINDOW }),
    ]);
    if (byIp.error || byEmail.error) {
      console.error(`[login] limit check failed: ${byIp.error?.code ?? byEmail.error?.code ?? "unknown"}`);
      return { error: "Sign in is not working now. Try again in a few minutes.", email };
    }
    if (!byIp.data || !byEmail.data) return { error: "Too many tries. Wait 15 minutes and try again.", email };
  } catch (err) {
    console.error(`[login] limit check failed: ${err instanceof Error ? err.name : "unknown"}`);
    return { error: "Sign in is not working now. Try again in a few minutes.", email };
  }

  const supabase = await createServerSupabase();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) return { error: WRONG, email };

  // Only staff and owner may use admin. A customer with a right password gets the same message.
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
  if (!profile || (profile.role !== "staff" && profile.role !== "owner")) {
    await supabase.auth.signOut();
    return { error: WRONG, email };
  }
  redirect("/admin");
}

export async function logout() {
  const supabase = await createServerSupabase();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
