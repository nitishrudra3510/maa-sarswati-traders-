import Image from "next/image";
import { company } from "@/config/company";

const href = `${company.whatsappHref}?text=${encodeURIComponent("Hello, I would like to sell my crop. Please tell me how to start.")}`;

export function SellYourCrop() {
  return (
    <section id="sell-your-crop" aria-labelledby="sell-h" className="on-dark relative isolate overflow-hidden text-white" data-mask>
      <div className="relative">
        <Image
          src="/photos/wheat-field.jpg"
          alt=""
          fill
          sizes="100vw"
          quality={70}
          className="-z-10 object-cover"
          style={{ objectPosition: "50% 65%" }}
        />
        {/* Lighter than before so the field shows. Contrast of the text on the photo was measured at 4.5:1 or more. */}
        <span aria-hidden="true" className="absolute inset-0 -z-10 bg-forest/65 md:hidden" />
        <span
          aria-hidden="true"
          className="absolute inset-0 -z-10 hidden md:block"
          style={{ background: "linear-gradient(90deg, rgb(18 55 42 / .82) 0%, rgb(18 55 42 / .7) 45%, rgb(18 55 42 / .2) 100%)" }}
        />
        <div className="px-page flex min-h-[clamp(460px,60vw,640px)] flex-col items-start justify-center py-[clamp(64px,8vw,112px)]">
          <h2 id="sell-h" className="max-w-[14em] text-[clamp(38px,5.6vw,84px)] leading-[1.1] tracking-[-0.02em]">
            <span lang="hi" className="block font-display leading-[1.3] font-bold">अपनी फसल हमें बेचें</span>
            <span className="block">Sell your crop</span>
          </h2>
          <p className="mt-5 max-w-[30em] text-[clamp(18px,1.6vw,22px)] leading-[1.6]">
            Message us on WhatsApp and tell us what you grow. We will reply and guide you.
          </p>
          <a href={href} target="_blank" rel="noopener noreferrer" className="btn btn-marigold mt-8">
            Sell your crop on WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
