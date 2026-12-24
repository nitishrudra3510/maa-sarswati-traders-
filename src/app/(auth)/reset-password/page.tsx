import type { Metadata } from "next";
import { connection } from "next/server";
import { AuthShell } from "@/features/auth/AuthShell";
import { TextLink } from "@/features/auth/forms-ui";
import { ResetForm } from "@/features/auth/ResetForm";
import { createServerSupabase } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Choose a new password", alternates: { canonical: "/reset-password" } };

export default async function ResetPasswordPage() {
  await connection();
  // The email link signs the person in for a short time. Without that, there is nothing to reset.
  const supabase = await createServerSupabase();
  const { data } = await supabase.auth.getUser();
  if (!data.user) {
    return (
      <AuthShell title="This link has expired" intro="The link to choose a new password is old or was already used.">
        <TextLink href="/forgot-password">Ask for a new link</TextLink>
      </AuthShell>
    );
  }
  return (
    <AuthShell title="Choose a new password">
      <ResetForm />
    </AuthShell>
  );
}
