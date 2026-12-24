import Image from "next/image";
import { getContact } from "@/features/settings/queries";
import { CallLink } from "@/features/settings/ContactLinks";

// Real photo of our shop, from legacy/sarswati.jpeg (docs/photo-credits.md).
export async function VisitShop() {
  const c = await getContact();
  const directionsHref = c.place ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.place)}` : null;
  return (
    <section id="visit-shop" aria-labelledby="visit-h" className="scroll-mt-20 bg-sand-soft py-[clamp(64px,8vw,128px)] text-dark">
      <div className="px-page">
        <p className="text-[15px] font-semibold tracking-[.16em] text-clay uppercase">Visit our shop</p>
        <h2 id="visit-h" className="mt-4 max-w-[16em] text-[clamp(34px,4.4vw,64px)] leading-[1.06] tracking-[-0.025em]">
          Come and see us in Nawada
        </h2>

        <figure data-mask className="mt-[clamp(28px,4vw,48px)] m-0">
          {/* Phone: crop to the right side, where our Hindi name is painted. Desktop: the full wide photo. */}
          <div className="relative aspect-[3/2] w-full overflow-hidden rounded-[22px] md:aspect-[1994/789]">
            <Image
              src="/photos/shop-front.jpg"
              alt="Our shop front in Taropur, with the Hindi name Maa Sarswati Traders painted on the wall"
              fill
              sizes="(min-width: 1280px) 1200px, 100vw"
              quality={75}
              className="object-cover object-[100%_50%] md:object-center"
            />
          </div>
          <figcaption className="mt-3 text-[16px] text-muted">Our shop in Taropur, Nawada</figcaption>
        </figure>

        {c.place && <address className="mt-8 text-[clamp(20px,2vw,26px)] leading-[1.5] not-italic">{c.place}{c.pin ? ` ${c.pin}` : ""}</address>}
        {c.timings && <p className="mt-2 text-[18px]">{c.timings}</p>}
        <div className="mt-6 flex flex-wrap gap-3">
          <CallLink prefix="Call " className="btn btn-marigold" />
          {directionsHref && <a
            href={directionsHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn border-dark text-dark hover:bg-dark/5"
          >
            Get directions<span className="sr-only"> (opens Google Maps)</span>
          </a>}
        </div>
      </div>
    </section>
  );
}
