import type { ReactNode } from "react";
import { CallLink, WaLink } from "@/features/settings/ContactLinks";

/** Short, friendly message for when the database is slow or down. Always offers WhatsApp and Call. */
export function ServiceNotice({ title = "We are a little slow right now", whatsappText, children }: { title?: string; whatsappText?: string; children?: ReactNode }) {
  return (
    <div role="alert" className="max-w-[40em] rounded-[22px] border border-line bg-white p-8">
      <h2 className="font-display text-[28px] font-semibold">{title}</h2>
      <p className="mt-2 text-[18px] leading-[1.6] text-[#3d4a42]">The page could not load fully. Please try again in a minute. Or reach us directly and we will help you right away.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        {children}
        <WaLink text={whatsappText ?? "Hello, please send me today's rates."} className="btn btn-ghost-dark">
          Ask on WhatsApp
        </WaLink>
        <CallLink prefix="Call " className="btn btn-ghost-dark" />
      </div>
    </div>
  );
}
