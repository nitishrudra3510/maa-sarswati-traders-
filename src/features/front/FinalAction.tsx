import { CallLink, WaLink } from "@/features/settings/ContactLinks";

const message = "Hello, I would like to know about your products and rates.";

export function FinalAction() {
  return (
    <section id="final-action" aria-labelledby="final-h" className="bg-marigold py-[clamp(56px,7vw,104px)] text-dark">
      <div className="px-page flex flex-col items-start gap-8 md:flex-row md:items-center md:justify-between">
        <h2 id="final-h" className="text-[clamp(36px,5.2vw,76px)] leading-[1.08] font-bold tracking-[-0.02em]">
          Tell us what you need
        </h2>
        <div className="flex flex-wrap gap-3">
          <WaLink text={message} className="btn bg-dark text-white hover:bg-forest">
            WhatsApp<span className="sr-only"> (opens in a new tab)</span>
          </WaLink>
          <CallLink prefix="Call " className="btn border-dark text-dark hover:bg-dark/10" />
        </div>
      </div>
    </section>
  );
}
