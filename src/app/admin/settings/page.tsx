import { AdminShell } from "@/features/admin/AdminShell";
import { SettingsForm, type SettingItem } from "@/features/admin/SettingsForm";
import { Notice, PageHead } from "@/features/admin/ui";
import { SETTING_FIELDS } from "@/features/settings/contact";
import { requireOwner } from "@/lib/auth";

export default async function SettingsPage() {
  const { db, staff } = await requireOwner();
  const { data, error } = await db.from("settings").select("key, value, is_public").not("key", "like", "ai\\_%");
  const known = new Map(SETTING_FIELDS.map((f, i) => [f.key, { ...f, order: i }]));
  const items: SettingItem[] = (data ?? [])
    .map((r) => ({ key: r.key, label: known.get(r.key)?.label ?? r.key, hint: known.get(r.key)?.hint, value: r.value, is_public: r.is_public, order: known.get(r.key)?.order ?? 999 }))
    .sort((a, b) => a.order - b.order || a.key.localeCompare(b.key))
    .map((r) => ({ key: r.key, label: r.label, hint: r.hint, value: r.value, is_public: r.is_public }));

  return (
    <AdminShell staff={staff}>
      <PageHead title="Company settings" />
      {error ? <Notice tone="error">Could not load the settings. Refresh the page.</Notice> : <SettingsForm items={items} />}
    </AdminShell>
  );
}
