"use client";

import { startTransition, useActionState, useState, type FormEvent } from "react";
import { Checkbox } from "@/components/ui/Checkbox";
import { Field } from "@/components/ui/Field";
import { saveSettings, type SettingsFormState } from "./settings-actions";
import { btn, cardClass } from "./ui";
import { useUnsavedGuard } from "./UnsavedGuard";

const FORM_ID = "settings-form";
const initial: SettingsFormState = { errors: {}, saved: 0 };

export type SettingItem = { key: string; label: string; hint?: string; value: string; is_public: boolean };

export function SettingsForm({ items }: { items: SettingItem[] }) {
  const [state, action, pending] = useActionState(saveSettings, initial);
  const [dirty, setDirty] = useState(false);
  const [seen, setSeen] = useState(0);
  if (state.saved !== seen) {
    setSeen(state.saved);
    setDirty(false);
  }
  useUnsavedGuard(dirty, FORM_ID);
  // Sent by hand, so React does not reset the boxes after saving.
  function onSubmit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const data = new FormData(ev.currentTarget);
    startTransition(() => action(data));
  }
  const failed = Object.keys(state.errors).length > 0 || (!!state.message && state.message.startsWith("Could not"));

  return (
    <form id={FORM_ID} onSubmit={onSubmit} onChange={() => setDirty(true)} noValidate className="space-y-4">
      {state.message && (
        <p role={failed ? "alert" : "status"} className={`rounded-ctl border px-4 py-3 font-semibold ${failed ? "border-error bg-error-bg text-error" : "border-success bg-success-bg text-success"}`}>
          {state.message}
        </p>
      )}
      <p className="text-muted">A value is shown on the website only when “Show on website” is on and the box is not empty. Leave unconfirmed facts hidden.</p>
      <ul className="space-y-4">
        {items.map((it) => (
          <li key={it.key} className={`${cardClass} grid gap-x-6 md:grid-cols-[2fr_1fr] md:items-start`}>
            <Field label={it.label} name={`v:${it.key}`} id={`v-${it.key}`} defaultValue={it.value} hint={it.hint} error={state.errors[it.key]} />
            <Checkbox label="Show on website" name={`p:${it.key}`} id={`p-${it.key}`} defaultChecked={it.is_public} className="md:mt-7" />
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className={btn.main} disabled={pending} aria-busy={pending}>{pending ? "Saving…" : "Save settings"}</button>
        {dirty && <span className="text-muted" aria-live="polite">You have unsaved changes.</span>}
      </div>
    </form>
  );
}
