import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";
import { supabaseFetch } from "./fetch";

/**
 * Admin client with the secret key. It skips row level security, so use it only in server code
 * that has already checked who is asking (staff role) or that saves a public form after Zod checks.
 */
export function createAdminSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Supabase admin settings are missing.");
  return createClient<Database>(url, key, { auth: { persistSession: false, autoRefreshToken: false }, global: { fetch: supabaseFetch }, db: { retry: false } });
}
