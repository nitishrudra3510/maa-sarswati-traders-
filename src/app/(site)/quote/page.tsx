import type { Metadata } from "next";
import { QuoteForm } from "@/features/enquiry/QuoteForm";

export const metadata: Metadata = {
  title: "Get a quote",
  description: "Make a list of products and send it to Maa Sarswati, Nawada. We call you with today’s rate.",
  alternates: { canonical: "/quote" },
};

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
        <QuoteForm />
      </div>
    </main>
  );
}
