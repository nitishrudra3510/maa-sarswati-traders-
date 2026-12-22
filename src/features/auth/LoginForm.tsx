"use client";

import { useActionState } from "react";
import { Field } from "@/components/ui/Field";
import { login, type LoginState } from "./actions";
import { FormError, FormNotice, submitClass, TextLink } from "./forms-ui";
import { PasswordField } from "./PasswordField";

export function LoginForm({ next, notice }: { next: string; notice?: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <form action={action} noValidate className="space-y-4">
      {notice && <FormNotice>{notice}</FormNotice>}
      {state.error && <FormError>{state.error}</FormError>}
      <input type="hidden" name="next" value={next} />
      <Field label="Email" name="email" type="email" autoComplete="username" required defaultValue={state.email} error={state.emailError} />
      <PasswordField label="Password" name="password" autoComplete="current-password" required error={state.passwordError} />
      <button type="submit" disabled={pending} className={submitClass}>
        {pending ? "Logging in" : "Log in"}
      </button>
      <p className="flex flex-wrap justify-between gap-x-4">
        <TextLink href="/forgot-password">Forgot your password?</TextLink>
        <TextLink href="/signup">Create an account</TextLink>
      </p>
    </form>
  );
}
