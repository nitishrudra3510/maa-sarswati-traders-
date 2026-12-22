import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard, PRODUCT_PHOTOS } from "@/components/site/ProductCard";
import { AddToList } from "@/features/enquiry/AddToList";
import { company } from "@/config/company";
import { getProductBySlug, getProductExtras, listDivisions, listProducts, listRelated, type Product } from "@/features/products/queries";
import { unitName } from "@/features/products/filters";
import { publicSupabaseEnv } from "@/lib/supabase/env";

const whatsapp = (text: string) => `${company.whatsappHref}?text=${encodeURIComponent(text)}`;

/** Specs are stored as JSON. Keep only well-formed label/value pairs. */
function readSpecs(json: Product["specs"]): { label: string; value: string }[] {
  if (!Array.isArray(json)) return [];
  return json.flatMap((s) =>
    s && typeof s === "object" && !Array.isArray(s) && typeof s.label === "string" && typeof s.value === "string" && s.label && s.value ? [{ label: s.label, value: s.value }] : [],
  );
}

const imageUrl = (path: string) => {
  const env = publicSupabaseEnv();
  return env ? `${env.url}/storage/v1/object/public/product-images/${path.replace(/^\/+/, "")}` : null;
};

export async function generateStaticParams() {
  const res = await listProducts();
  const slugs = res.ok ? res.data.map((p) => ({ slug: p.slug })) : [];
  // At least one entry is needed for the build; an unknown slug still resolves to the 404 page.
  return slugs.length ? slugs : [{ slug: "wheat" }];
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const res = await getProductBySlug(slug);
  if (!res.ok || !res.data) return { title: "Product not found", robots: { index: false } };
  const p = res.data;
  const title = `${p.name_en} (${p.name_hi})`;
  const description = p.summary || `${p.name_en} from Maa Sarswati, Nawada. Ask for today’s rate on WhatsApp.`;
  const photo = PRODUCT_PHOTOS[p.slug];
  return {
    title,
    description,
    alternates: { canonical: `/products/${p.slug}` },
    openGraph: { type: "website", title, description, url: `/products/${p.slug}`, siteName: company.name, ...(photo ? { images: [{ url: photo.src, alt: photo.alt }] } : {}) },
    twitter: { card: photo ? "summary_large_image" : "summary", title, description, ...(photo ? { images: [photo.src] } : {}) },
  };
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const res = await getProductBySlug(slug);
  if (!res.ok) throw new Error("Product could not be loaded");
  const p = res.data;
  if (!p) notFound();

  const [divisions, extras, related] = await Promise.all([listDivisions(), getProductExtras(p.id), listRelated(p, 4)]);
  const division = divisions.ok ? divisions.data.find((d) => d.id === p.division_id) : undefined;
  const photo = PRODUCT_PHOTOS[p.slug];
  const dbImages = extras.ok ? extras.data.images.flatMap((i) => { const src = imageUrl(i.path); return src ? [{ src, alt: i.alt || p.name_en }] : []; }) : [];
  const rates = extras.ok ? extras.data.rates : [];
  const specs = readSpecs(p.specs);
  const description = p.description.trim();

  return (
    <main id="main" className="bg-cream text-dark">
      <div className="on-dark bg-forest pt-[calc(72px+clamp(20px,3vw,40px))] pb-[clamp(20px,3vw,40px)] text-white lg:pt-[calc(84px+clamp(20px,3vw,40px))]">
        <nav aria-label="Breadcrumb" className="px-page">
          <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[16px]">
            <li><Link href="/products" className="inline-flex min-h-11 items-center underline underline-offset-4">Products</Link></li>
            {division && (
              <>
                <li aria-hidden="true">/</li>
                <li><Link href={`/products?division=${encodeURIComponent(division.id)}`} className="inline-flex min-h-11 items-center underline underline-offset-4">{division.name_en}</Link></li>
              </>
            )}
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="font-semibold">{p.name_en}</li>
          </ol>
        </nav>
      </div>

      <div className="px-page grid gap-8 py-8 lg:grid-cols-2 lg:gap-14 lg:py-12">
        <div className="grid gap-4 self-start">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[22px] border border-line" style={{ background: p.tile_bg }}>
            {dbImages[0] ? (
              <Image src={dbImages[0].src} alt={dbImages[0].alt} fill priority sizes="(min-width: 1024px) 45vw, 92vw" quality={75} className="object-cover" />
            ) : photo ? (
              <Image src={photo.src} alt={photo.alt} fill priority sizes="(min-width: 1024px) 45vw, 92vw" quality={75} className="object-cover" style={{ objectPosition: photo.focus }} />
            ) : (
              <span aria-hidden="true" lang="hi" className="absolute inset-0 flex items-center justify-center font-display text-[clamp(96px,14vw,180px)] leading-[1.3] font-bold" style={{ color: p.tile_ink }}>
                {p.name_hi}
              </span>
            )}
          </div>
          {dbImages.length > 1 && (
            <ul className="grid grid-cols-3 gap-3">
              {dbImages.slice(1, 4).map((img) => (
                <li key={img.src} className="relative aspect-[4/3] overflow-hidden rounded-[14px] border border-line">
                  <Image src={img.src} alt={img.alt} fill sizes="15vw" quality={70} className="object-cover" />
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <h1 lang="hi" className="font-display text-[clamp(44px,5vw,72px)] leading-[1.2] font-bold">{p.name_hi}</h1>
          <p className="text-[clamp(22px,2.2vw,30px)] font-semibold">{p.name_en}</p>
          {p.summary && <p className="mt-4 max-w-[34em] text-[18px] leading-[1.65] text-[#3d4a42]">{p.summary}</p>}

          {p.units.length > 0 && (
            <div className="mt-6">
              <h2 className="text-[16px] font-semibold tracking-[.12em] text-clay uppercase">Sold in</h2>
              <ul className="mt-2 flex flex-wrap gap-2">
                {p.units.map((u) => (
                  <li key={u} className="inline-flex min-h-11 items-center rounded-full border border-line bg-white px-4 text-[16px] font-semibold">{unitName(u)}</li>
                ))}
              </ul>
            </div>
          )}

          {rates.length > 0 && (
            <div className="mt-6">
              <h2 className="text-[16px] font-semibold tracking-[.12em] text-clay uppercase">Published rate</h2>
              <ul className="mt-2 grid gap-1 text-[18px]">
                {rates.map((r) => (
                  <li key={r.id}>
                    {r.grade ? `${r.grade}: ` : ""}<strong>₹{Number(r.price).toLocaleString("en-IN")}</strong> per {unitName(r.unit).toLowerCase()}
                  </li>
                ))}
              </ul>
              <p className="mt-1 text-[16px] text-[#4a5750]">Rates change. Ask on WhatsApp to confirm today’s rate.</p>
            </div>
          )}

          <div className="mt-8 flex flex-wrap gap-3">
          <AddToList product={p} className="w-full sm:w-auto" />
          <a
            href={whatsapp(`Hello, please send me today's rate for ${p.name_en}.`)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Ask today’s rate for ${p.name_en} on WhatsApp`}
            className="btn btn-marigold w-full sm:w-auto"
          >
            Ask today’s rate <span className="arr" aria-hidden="true">→</span>
          </a>
          </div>

          {description && (
            <section aria-labelledby="desc-h" className="mt-10">
              <h2 id="desc-h" className="font-display text-[28px] font-semibold">About this product</h2>
              <p className="mt-2 max-w-[34em] text-[18px] leading-[1.65] whitespace-pre-line text-[#3d4a42]">{description}</p>
            </section>
          )}

          {specs.length > 0 && (
            <section aria-labelledby="specs-h" className="mt-10">
              <h2 id="specs-h" className="font-display text-[28px] font-semibold">Details</h2>
              <dl className="mt-3 divide-y divide-line rounded-[18px] border border-line bg-white">
                {specs.map((s) => (
                  <div key={s.label} className="grid grid-cols-[1fr_1.4fr] gap-4 px-5 py-3 text-[17px]">
                    <dt className="font-semibold">{s.label}</dt>
                    <dd>{s.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
        </div>
      </div>

      {related.ok && related.data.length > 0 && (
        <section aria-labelledby="related-h" className="px-page pb-[clamp(48px,6vw,96px)]">
          <h2 id="related-h" className="font-display text-[clamp(28px,3vw,40px)] font-semibold">
            More {division ? division.name_en.toLowerCase() : "products"}
          </h2>
          <ul className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {related.data.map((r) => (
              <li key={r.id}>
                <ProductCard product={r} sizes="(min-width: 1280px) 22vw, (min-width: 640px) 45vw, 92vw" />
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
