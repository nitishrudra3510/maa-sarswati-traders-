import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { QuoteForm, type KnownDetails } from "@/features/enquiry/QuoteForm";
import { createServerSupabase } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Get a quote",
  description: "Make a list of products and send it to Maa Sarswati, Nawada. We call you with today’s rate.",
  alternates: { canonical: "/quote" },
};

/** Reads the session at request time. A visitor gets the plain form; a customer gets it with known details. */
async function QuoteWithAccount() {
  // The session is per person: never prepared ahead.
  await connection();
  let known: KnownDetails | undefined;
  try {
    const db = await createServerSupabase();
    const { data } = await db.auth.getUser();
    if (data.user) {
      const { data: p } = await db.from("profiles").select("full_name, phone, business_name, village, state, account_type").eq("id", data.user.id).maybeSingle();
      const t = p?.account_type;
      known = {
        fullName: p?.full_name.trim() ?? "",
        phone: p?.phone ?? "",
        email: data.user.email ?? "",
        businessName: p?.business_name ?? "",
        city: p?.village ?? "",
        state: p?.state ?? "",
        buyer: t === "business" || t === "partner" ? "business" : t === "home" ? "home" : "",
      };
    }
  } catch {
    // Could not read the session: show the plain form, which still works.
  }
  return <QuoteForm known={known} />;
}

export default function QuotePage() {
  return (
    <main id="main" className="bg-cream text-dark">
      <div className="on-dark bg-forest pt-[calc(72px+clamp(24px,4vw,56px))] pb-[clamp(24px,4vw,56px)] text-white lg:pt-[calc(84px+clamp(24px,4vw,56px))]">
        <div className="px-page">
          <h1 className="font-display text-[clamp(36px,4.5vw,60px)] leading-[1.15] font-bold">Get a quote</h1>
          <p className="mt-2 max-w-[34em] text-[18px] leading-[1.6] text-cream-text">Make a list, tell us where to deliver, and we call you with today’s rate. Nothing is paid on this page.</p>
        </div>
      </div>
      <div className="px-page py-[clamp(28px,4vw,56px)]">
        <Suspense fallback={<p role="status" className="text-[18px]">Loading your list…</p>}>
          <QuoteWithAccount />
        </Suspense>
      </div>
    </main>
  );
}
