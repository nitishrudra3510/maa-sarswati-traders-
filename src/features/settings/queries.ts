import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createPublicSupabase } from "@/lib/supabase/public";
import { buildContact, type Contact, type SettingLine } from "./contact";

async function cachedRows(): Promise<SettingLine[]> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
  cacheTag("settings");
  // Visitors only receive rows with is_public = true (row level security).
  const { data, error } = await createPublicSupabase().from("settings").select("key, value, is_public");
  if (error) throw new Error(error.message);
  return data;
}

/** Company contact details for public pages. Falls back to config/company.ts if the database fails. */
export async function getContact(): Promise<Contact> {
  try {
    return buildContact(await cachedRows());
  } catch (err) {
    console.error(`[settings] getContact failed: ${err instanceof Error ? err.message : "unknown"}`);
    return buildContact(null);
  }
}
