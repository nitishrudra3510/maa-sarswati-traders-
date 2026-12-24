import type { Metadata } from "next";
import { AuthShell } from "@/features/auth/AuthShell";
import { SignupForm } from "@/features/auth/SignupForm";

export const metadata: Metadata = { title: "Create account", alternates: { canonical: "/signup" } };

export default function SignupPage() {
  return (
    <AuthShell title="Create your account" intro="Three short steps. Nothing is paid here.">
      <SignupForm />
    </AuthShell>
  );
}
