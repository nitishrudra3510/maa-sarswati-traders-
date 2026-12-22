import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "./database.types";

/** Browser client. Uses the publishable key only; row level security decides what it can read. */
export function createBrowserSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Supabase public settings are missing.");
  return createBrowserClient<Database>(url, key);
}
