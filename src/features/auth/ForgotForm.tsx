"use client";

import { useActionState } from "react";
import { Field } from "@/components/ui/Field";
import { forgotPassword, type ForgotState } from "./actions";
import { FormError, FormNotice, Honeypot, submitClass, TextLink } from "./forms-ui";

export function ForgotForm() {
  const [state, action, pending] = useActionState<ForgotState, FormData>(forgotPassword, {});
  if (state.done) {
    return (
      <div className="space-y-4">
        <FormNotice>Check your email. If we can use that address, we have sent a link to choose a new password.</FormNotice>
        <p className="text-[17px] leading-[1.6]">The link works for a short time. If nothing comes in a few minutes, look in your spam folder.</p>
        <TextLink href="/login">Back to log in</TextLink>
      </div>
    );
  }
  return (
    <form action={action} noValidate className="relative space-y-4">
      {state.error && <FormError>{state.error}</FormError>}
      <Field label="Email" name="email" type="email" autoComplete="email" required defaultValue={state.email} error={state.emailError} />
      <Honeypot />
      <button type="submit" disabled={pending} className={submitClass}>
        {pending ? "Sending" : "Send the link"}
      </button>
      <TextLink href="/login">Back to log in</TextLink>
    </form>
  );
}
