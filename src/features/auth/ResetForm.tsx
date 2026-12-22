"use client";

import { useActionState } from "react";
import { resetPassword, type ResetState } from "./actions";
import { FormError, submitClass } from "./forms-ui";
import { PASSWORD_MIN } from "./schema";
import { PasswordField } from "./PasswordField";

export function ResetForm() {
  const [state, action, pending] = useActionState<ResetState, FormData>(resetPassword, {});
  return (
    <form action={action} noValidate className="space-y-4">
      {state.error && <FormError>{state.error}</FormError>}
      <PasswordField label="New password" name="password" autoComplete="new-password" required hint={`At least ${PASSWORD_MIN} characters`} error={state.passwordError} />
      <PasswordField label="New password again" name="confirm" autoComplete="new-password" required error={state.confirmError} />
      <button type="submit" disabled={pending} className={submitClass}>
        {pending ? "Saving" : "Save the new password"}
      </button>
    </form>
  );
}
