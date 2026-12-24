import type { Metadata } from "next";
import { AuthShell } from "@/features/auth/AuthShell";
import { ForgotForm } from "@/features/auth/ForgotForm";

export const metadata: Metadata = { title: "Forgot password", alternates: { canonical: "/forgot-password" } };

export default function ForgotPasswordPage() {
  return (
    <AuthShell title="Forgot your password?" intro="Enter your email. We will send a link to choose a new password.">
      <ForgotForm />
    </AuthShell>
  );
}
