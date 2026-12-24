"use client";

import { useActionState, startTransition, type FormEvent } from "react";
import { Field } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import { PasswordField } from "@/features/auth/PasswordField";
import { FormError, FormNotice, submitClass } from "@/features/auth/forms-ui";
import { LANGUAGES, PASSWORD_MIN, STATES } from "@/features/auth/schema";
import { changePassword, saveProfile, type PasswordState, type ProfileState } from "./actions";

export type ProfileValues = {
  fullName: string;
  businessName: string;
  city: string;
  district: string;
  state: string;
  pin: string;
  language: string;
  whatsappOk: boolean;
  phone: string;
  email: string;
};

/** Sent by hand, so React does not empty the boxes after a failed save. */
const submitBy = (action: (fd: FormData) => void) => (ev: FormEvent<HTMLFormElement>) => {
  ev.preventDefault();
  const fd = new FormData(ev.currentTarget);
  startTransition(() => action(fd));
};

export function ProfileForm({ values }: { values: ProfileValues }) {
  const [state, action, pending] = useActionState<ProfileState, FormData>(saveProfile, {});
  const e = state.errors ?? {};
  return (
    <form onSubmit={submitBy(action)} noValidate className="grid gap-5">
      {state.error && <FormError>{state.error}</FormError>}
      {state.ok && <FormNotice>Your details are saved.</FormNotice>}
      <Field label="Your name" name="fullName" autoComplete="name" defaultValue={values.fullName} error={e.fullName} />
      <Field label="Mobile number" name="phone" value={values.phone} readOnly hint="To change your number, call us." />
      <Field label="Email" name="email" value={values.email} readOnly hint="This is the email you log in with." />
      <Field label="Business name (optional)" name="businessName" autoComplete="organization" defaultValue={values.businessName} error={e.businessName} />
      <Field label="Village or city" name="city" autoComplete="address-level2" defaultValue={values.city} error={e.city} />
      <Field label="District" name="district" defaultValue={values.district} error={e.district} />
      <Select label="State" name="state" defaultValue={values.state} placeholder="Choose your state" options={STATES.map((s) => ({ value: s, label: s }))} error={e.state} />
      <Field label="PIN code" name="pin" inputMode="numeric" autoComplete="postal-code" defaultValue={values.pin} error={e.pin} />
      <Select label="Language" name="language" defaultValue={values.language} options={LANGUAGES.map((l) => ({ value: l.value, label: l.label }))} error={e.language} />
      <label className="flex min-h-11 items-start gap-3 text-[17px]">
        <input type="checkbox" name="whatsappOk" defaultChecked={values.whatsappOk} className="mt-1 size-5 accent-forest" />
        <span>You may send me messages on WhatsApp about my requests</span>
      </label>
      <div><button type="submit" disabled={pending} className={submitClass + " sm:w-auto"}>{pending ? "Saving" : "Save my details"}</button></div>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState<PasswordState, FormData>(changePassword, {});
  const e = state.errors ?? {};
  return (
    <form onSubmit={submitBy(action)} key={state.ok ? "done" : "open"} noValidate className="grid gap-5">
      {state.error && <FormError>{state.error}</FormError>}
      {state.ok && <FormNotice>Your password is changed.</FormNotice>}
      <PasswordField label="Current password" name="current" autoComplete="current-password" error={e.current} />
      <PasswordField label="New password" name="password" autoComplete="new-password" hint={`At least ${PASSWORD_MIN} characters`} error={e.password} />
      <PasswordField label="New password again" name="confirm" autoComplete="new-password" error={e.confirm} />
      <div><button type="submit" disabled={pending} className={submitClass + " sm:w-auto"}>{pending ? "Saving" : "Change password"}</button></div>
    </form>
  );
}
