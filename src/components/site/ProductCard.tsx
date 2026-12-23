import Image from "next/image";
import Link from "next/link";
import { WaLink } from "@/features/settings/ContactLinks";
import { AddToList } from "@/features/enquiry/AddToList";
import type { Product } from "@/features/products/queries";

/** Stock photo, only where it honestly matches the product. Otherwise a colour block with the Hindi name. */
export const PRODUCT_PHOTOS: Record<string, { src: string; alt: string; focus: string }> = {
  wheat: { src: "/photos/wheat-closeup.jpg", alt: "Close-up of ripe wheat ears", focus: "50% 50%" },
  dap: { src: "/photos/fertilizer-field.jpg", alt: "A hand spreading fertilizer over a green field", focus: "40% 30%" },
  cement: { src: "/photos/cement-bags.jpg", alt: "Cement bags stacked on a wooden pallet", focus: "50% 50%" },
  tmt: { src: "/photos/steel-bars.jpg", alt: "Bundled steel reinforcement bars", focus: "50% 50%" },
};

const UNIT_LABEL: Record<string, string> = { quintal: "Per quintal", kg: "Per kg", tonne: "Per tonne", bags: "Per bag", litre: "Per litre", pcs: "Per piece" };
const unitLabel = (units: string[]) => (units[0] ? (UNIT_LABEL[units[0]] ?? `Per ${units[0]}`) : "");

/** Hindi word on a colour tile: as big as 104px, but smaller for long names so it always fits the tile width. */
const tileFont = (hi: string) => `min(104px, ${(78 / (Math.max([...hi].length, 4) * 0.7)).toFixed(1)}cqi)`;

const ask = (name: string) => `Hello, please send me today's rate for ${name}.`;

/** Product card of the front page. No price is shown: the button asks for today's rate on WhatsApp. */
export function ProductCard({ product: p, sizes = "(min-width: 1024px) 30vw, 78vw" }: { product: Product; sizes?: string }) {
  const photo = PRODUCT_PHOTOS[p.slug];
  return (
    <article className="relative flex h-full flex-col overflow-hidden rounded-[22px] border border-line bg-white">
      <div className="relative aspect-[4/3] overflow-hidden" style={{ background: p.tile_bg, containerType: "inline-size" }}>
        {photo ? (
          <Image src={photo.src} alt={photo.alt} fill sizes={sizes} quality={70} className="object-cover" style={{ objectPosition: photo.focus }} />
        ) : (
          <span
            aria-hidden="true"
            lang="hi"
            className="absolute inset-0 flex items-center justify-center px-3 text-center font-display leading-[1.3] font-bold"
            style={{ color: p.tile_ink, fontSize: tileFont(p.name_hi) }}
          >
            {p.name_hi}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-[clamp(20px,2vw,28px)]">
        <h3 lang="hi" className="font-display text-[clamp(30px,2.6vw,40px)] leading-[1.3] font-bold">
          {/* The link covers the whole card (::after). The WhatsApp button sits above it. */}
          <Link href={`/products/${p.slug}`} aria-label={`${p.name_en}: see details`} className="no-underline after:absolute after:inset-0 after:z-0 after:content-[''] focus-visible:after:outline-2 focus-visible:after:outline-offset-2">
            {p.name_hi}
          </Link>
        </h3>
        <p className="text-[18px] font-semibold">{p.name_en}</p>
        <p className="mt-1 text-[16px] text-[#4a5750]">{unitLabel(p.units)}</p>
        <AddToList product={p} className="relative z-10 mt-6 w-full" />
        <WaLink
          text={ask(p.name_en)}
          aria-label={`Ask today’s rate for ${p.name_en} on WhatsApp`}
          className="btn btn-marigold relative z-10 mt-3 w-full"
        >
          Ask today’s rate <span className="arr" aria-hidden="true">→</span>
        </WaLink>
      </div>
    </article>
  );
}
