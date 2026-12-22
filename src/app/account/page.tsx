import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { LogoutButton } from "@/features/auth/LogoutButton";
import { ACCOUNT_TYPES } from "@/features/auth/schema";
import { createServerSupabase } from "@/lib/supabase/server";

export default async function AccountPage() {
  // Personal data: never prepared ahead, only at request time.
  await connection();
  const supabase = await createServerSupabase();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/login?next=/account");
  const { data: profile } = await supabase.from("profiles").select("full_name, account_type, role").eq("id", data.user.id).maybeSingle();

  const name = profile?.full_name.trim() || "";
  const type = ACCOUNT_TYPES.find((t) => t.value === profile?.account_type)?.label;
  const isStaff = profile?.role === "staff" || profile?.role === "owner";

  return (
    <main id="main" className="min-h-dvh bg-cream pt-[calc(72px+clamp(28px,5vw,64px))] pb-16 text-dark lg:pt-[calc(84px+clamp(28px,5vw,64px))]">
      <div className="px-page">
        <h1 className="font-display text-[clamp(32px,4vw,52px)] leading-[1.1] font-bold">{name ? `Welcome, ${name}` : "Welcome"}</h1>
        {type && <p className="mt-2 text-[18px] text-[#3d4a42]">Account type: {type}</p>}
        <p className="mt-4 max-w-[34em] text-[18px] leading-[1.6]">Your account is ready. For now you can browse products and ask for a quote. Your past requests will show here soon.</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/products" className="btn btn-marigold">Browse products</Link>
          <Link href="/quote" className="btn btn-ghost-dark">Get a quote</Link>
          {isStaff && <Link href="/admin" className="btn btn-ghost-dark">Go to admin</Link>}
          <LogoutButton />
        </div>
      </div>
    </main>
  );
}
