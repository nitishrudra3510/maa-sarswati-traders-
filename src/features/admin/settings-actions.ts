"use server";

import { updateTag } from "next/cache";
import { requireOwner } from "@/lib/auth";
import { checkSetting } from "@/features/settings/validate";

/*
  Owner only: requireOwner() runs first, on the server. The edit uses the owner's own client, so
  change_log records who changed what, and the database policy "owner settings" also refuses staff.
  The ai_ rows are never read or written here.
*/

export type SettingsFormState = { errors: Record<string, string>; saved: number; message?: string };

export async function saveSettings(prev: SettingsFormState, form: FormData): Promise<SettingsFormState> {
  const { db } = await requireOwner();
  const current = await db.from("settings").select("key, value, is_public").not("key", "like", "ai\\_%");
  if (current.error || !current.data) {
    console.error(`[admin] settings read failed: ${current.error?.code ?? "unknown"}`);
    return { errors: {}, saved: prev.saved, message: "Could not load the settings. Please try again." };
  }

  const errors: Record<string, string> = {};
  const changes: Array<{ key: string; value: string; is_public: boolean }> = [];
  // Only keys that already exist are edited: a posted form cannot add rows or touch ai_ rows.
  for (const row of current.data) {
    const sent = form.get(`v:${row.key}`);
    if (typeof sent !== "string") continue;
    const checked = checkSetting(row.key, sent);
    if (!checked.ok) {
      errors[row.key] = checked.error;
      continue;
    }
    const isPublic = form.get(`p:${row.key}`) === "on";
    if (isPublic && checked.value === "") {
      errors[row.key] = "Enter a value first, or switch off “Show on website”";
      continue;
    }
    if (checked.value !== row.value || isPublic !== row.is_public) changes.push({ key: row.key, value: checked.value, is_public: isPublic });
  }
  if (Object.keys(errors).length) return { errors, saved: prev.saved, message: "Some answers need fixing. Nothing was saved." };

  for (const c of changes) {
    const { data, error } = await db.from("settings").update({ value: c.value, is_public: c.is_public }).eq("key", c.key).select("key");
    if (error || !data?.length) {
      console.error(`[admin] settings update failed: ${error?.code ?? "no row"}`);
      return { errors: {}, saved: prev.saved, message: "Could not save everything. Please check the page and try again." };
    }
  }
  if (changes.length) updateTag("settings");
  return { errors: {}, saved: prev.saved + 1, message: changes.length ? "Saved. The website now shows the new details." : "Nothing was changed." };
}
