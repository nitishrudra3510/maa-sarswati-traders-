"use client";

import { WaLink } from "@/features/settings/ContactLinks";

export default function ProductsError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main id="main" className="bg-cream px-page pt-40 pb-16 text-dark">
      <div className="max-w-[40em] rounded-[22px] border border-line bg-white p-8">
        <h1 className="font-display text-[28px] font-semibold">Something went wrong</h1>
        <p className="mt-2 text-[18px] leading-[1.6] text-[#3d4a42]">The product list could not be shown. Please try again, or message us on WhatsApp.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={reset} className="btn btn-marigold">
            Try again
          </button>
          <WaLink className="btn btn-ghost-dark">
            Ask on WhatsApp
          </WaLink>
        </div>
      </div>
    </main>
  );
}
