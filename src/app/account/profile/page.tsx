import type { Metadata } from "next";
import { AccountShell, panel } from "@/features/account/AccountShell";
import { PasswordForm, ProfileForm } from "@/features/account/ProfileForms";
import { requireCustomer } from "@/features/account/server";
import { formatPhone } from "@/lib/format";

export const metadata: Metadata = { title: "My profile" };

export default async function ProfilePage() {
  const { db, user } = await requireCustomer("/account/profile");
  const { data: p } = await db
    .from("profiles")
    .select("full_name, business_name, village, district, state, pin, language, whatsapp_ok, phone")
    .eq("id", user.id)
    .maybeSingle();
  return (
    <AccountShell current="/account/profile" title="My profile" intro="Your details are filled in on the quote form for you.">
      <div className="grid max-w-[40em] gap-8">
        <section aria-labelledby="details-h" className={panel}>
          <h2 id="details-h" className="mb-5 font-display text-[24px] font-semibold">Your details</h2>
          <ProfileForm
            values={{
              fullName: p?.full_name ?? "",
              businessName: p?.business_name ?? "",
              city: p?.village ?? "",
              district: p?.district ?? "",
              state: p?.state ?? "",
              pin: p?.pin ?? "",
              language: p?.language ?? "en",
              whatsappOk: p?.whatsapp_ok ?? false,
              phone: p?.phone ? formatPhone(p.phone) : "",
              email: user.email ?? "",
            }}
          />
        </section>
        <section aria-labelledby="pw-h" className={panel}>
          <h2 id="pw-h" className="mb-5 font-display text-[24px] font-semibold">Change password</h2>
          <PasswordForm />
        </section>
      </div>
    </AccountShell>
  );
}
