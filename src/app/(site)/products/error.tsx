"use client";

import { ServiceNotice } from "@/components/site/ServiceNotice";

export default function ProductsError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main id="main" className="bg-cream px-page pt-40 pb-16 text-dark">
      <ServiceNotice title="The product list could not be shown">
        <button type="button" onClick={reset} className="btn btn-marigold">
          Try again
        </button>
      </ServiceNotice>
    </main>
  );
}
