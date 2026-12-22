import Link from "next/link";
import type { CSSProperties } from "react";
import { company } from "@/config/company";
import { listProducts } from "@/features/products/queries";
import { ProductCard } from "@/components/site/ProductCard";
import { ProductCarousel } from "./ProductCarousel";

const PICKS = ["wheat", "rice", "masoor", "dap", "cement", "tmt"];

export async function Products() {
  const result = await listProducts();
  const bySlug = new Map(result.ok ? result.data.map((p) => [p.slug, p]) : []);
  return (
    <section id="products" aria-labelledby="products-h" className="scroll-mt-20 bg-cream py-[clamp(64px,8vw,128px)] text-dark">
      <div className="px-page max-w-[52em]">
        <p className="text-[15px] font-semibold tracking-[.16em] text-clay uppercase">Popular products</p>
        <h2 id="products-h" data-lines className="mt-4 text-[clamp(34px,4.4vw,64px)] leading-[1.06] tracking-[-0.025em]">
          <span className="line" style={{ "--i": 0 } as CSSProperties}>
            <span>What people ask for most.</span>
          </span>
        </h2>
        <p className="mt-5 max-w-[34em] text-[18px] leading-[1.65] text-[#3d4a42]" data-reveal>
          Rates change every day, so we do not print a price here. Tap the button and we send today’s rate on WhatsApp.
        </p>
      </div>

      {!result.ok || bySlug.size === 0 ? (
        <div className="px-page mt-8">
          <p className="max-w-[34em] text-[18px] leading-[1.65] text-[#3d4a42]">
            Our product list is not loading right now. Message us on WhatsApp and we will send you what you need.
          </p>
          <a href={`${company.whatsappHref}?text=${encodeURIComponent("Hello, please send me today's rates.")}`} target="_blank" rel="noopener noreferrer" className="btn btn-marigold mt-6">
            Ask on WhatsApp <span className="arr" aria-hidden="true">→</span>
          </a>
        </div>
      ) : (
      <div className="mt-[clamp(28px,3.5vw,48px)]">
        <ProductCarousel label="Popular products">
          {PICKS.map((slug, i) => {
            const p = bySlug.get(slug);
            if (!p) return null;
            return (
              <li
                key={p.slug}
                data-reveal
                style={{ transitionDelay: `${Math.min(i, 3) * 0.1}s` }}
                className="pc-card w-[78%] flex-none snap-start sm:w-[52%] lg:w-[calc((100%-40px)/3)]"
              >
                <ProductCard product={p} />
              </li>
            );
          })}
        </ProductCarousel>
        <div className="px-page mt-8">
          <Link href="/products" className="btn btn-marigold">
            See all products <span className="arr" aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
      )}
    </section>
  );
}
