import { redirect } from "next/navigation";
import { LoginForm } from "@/features/admin/LoginForm";
import { isStaffSignedIn } from "@/lib/auth";

export default async function AdminLoginPage() {
  if (await isStaffSignedIn()) redirect("/admin");
  return (
    <main id="main" className="mx-auto max-w-sm px-4 py-12">
      <h1 className="font-display text-2xl font-bold text-forest">Staff sign in</h1>
      <p className="mt-1 mb-6 text-muted">Maa Sarswati Pvt. Ltd. admin. For staff only.</p>
      <div className="rounded-card border border-line bg-card p-5">
        <LoginForm />
      </div>
    </main>
  );
}
