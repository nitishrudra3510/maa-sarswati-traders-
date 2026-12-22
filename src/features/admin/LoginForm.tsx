"use client";

import { useActionState } from "react";
import { Field } from "@/components/ui/Field";
import { login, type LoginState } from "./login-actions";
import { btn } from "./ui";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <form action={action} noValidate className="space-y-4">
      {state.error && (
        <p role="alert" className="rounded-ctl border border-error bg-error-bg px-4 py-3 font-semibold text-error">
          {state.error}
        </p>
      )}
      <Field label="Email" name="email" type="email" autoComplete="username" required defaultValue={state.email} error={state.emailError} />
      <Field label="Password" name="password" type="password" autoComplete="current-password" required error={state.passwordError} />
      <button type="submit" disabled={pending} className={`${btn.main} w-full disabled:opacity-70`}>
        {pending ? "Signing in" : "Sign in"}
      </button>
    </form>
  );
}
