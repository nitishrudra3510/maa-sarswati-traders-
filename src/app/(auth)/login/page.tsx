import type { Metadata } from "next";
import { AuthShell } from "@/features/auth/AuthShell";
import { LoginForm } from "@/features/auth/LoginForm";
import { safeNext } from "@/lib/safe-redirect";

export const metadata: Metadata = { title: "Log in", alternates: { canonical: "/login" } };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const q = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const next = safeNext(one(q.next), "/account");
  const notice = one(q.link) === "bad" ? "That link did not work. It may be old or already used. Log in, or ask for a new link." : undefined;
  return (
    <AuthShell title="Log in" intro="Welcome back to Maa Sarswati.">
      <LoginForm next={next} notice={notice} />
    </AuthShell>
  );
}
