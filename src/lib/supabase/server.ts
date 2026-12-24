import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "./database.types";
import { publicSupabaseEnv } from "./env";
import { supabaseFetch } from "./fetch";

/** Server client for pages and actions. Publishable key plus the visitor's own session cookies. */
export async function createServerSupabase() {
  const env = publicSupabaseEnv();
  if (!env) throw new Error("Supabase public settings are missing.");
  const store = await cookies();
  return createServerClient<Database>(env.url, env.key, {
    global: { fetch: supabaseFetch },
    db: { retry: false }, // the one retry lives in supabaseFetch
    cookies: {
      getAll: () => store.getAll(),
      setAll(list) {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Called from a Server Component, where cookies are read-only. Safe to ignore.
        }
      },
    },
  });
}
