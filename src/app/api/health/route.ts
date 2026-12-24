import { createClient } from "@supabase/supabase-js";
import { publicSupabaseEnv } from "@/lib/supabase/env";
import { supabaseFetch } from "@/lib/supabase/fetch";

/** Returns only "ok" or "not ok". No details, so nothing leaks. */
export async function GET() {
  const headers = { "content-type": "text/plain", "cache-control": "no-store" };
  try {
    const env = publicSupabaseEnv();
    if (!env) throw new Error("missing settings");
    const { error } = await createClient(env.url, env.key, { auth: { persistSession: false }, global: { fetch: supabaseFetch }, db: { retry: false } })
      .from("divisions")
      .select("id", { head: true, count: "exact" })
      .limit(1);
    if (error) throw error;
    return new Response("ok", { status: 200, headers });
  } catch {
    return new Response("not ok", { status: 503, headers });
  }
}
