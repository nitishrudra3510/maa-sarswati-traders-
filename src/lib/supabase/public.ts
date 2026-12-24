import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";
import { publicSupabaseEnv } from "./env";
import { supabaseFetch } from "./fetch";

/** Cookie-free client, so cached pages stay cacheable. Visitors only see what row level security allows. */
export function createPublicSupabase() {
  const env = publicSupabaseEnv();
  if (!env) throw new Error("Supabase public settings are missing.");
  return createClient<Database>(env.url, env.key, { auth: { persistSession: false, autoRefreshToken: false }, global: { fetch: supabaseFetch }, db: { retry: false } });
}
