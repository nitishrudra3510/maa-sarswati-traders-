import Link from "next/link";
import { WaLink } from "@/features/settings/ContactLinks";

export default function ProductNotFound() {
  return (
    <main id="main" className="bg-cream px-page pt-40 pb-20 text-dark">
      <div className="max-w-[40em] rounded-[22px] border border-line bg-white p-8">
        <h1 className="font-display text-[clamp(30px,3.4vw,44px)] font-semibold">We could not find this product</h1>
        <p className="mt-2 text-[18px] leading-[1.6] text-[#3d4a42]">It may have moved or is not listed right now. See all our products, or ask us on WhatsApp.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/products" className="btn btn-marigold">See all products</Link>
          <WaLink className="btn btn-ghost-dark">Ask on WhatsApp</WaLink>
        </div>
      </div>
    </main>
  );
}
