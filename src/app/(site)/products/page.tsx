import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/site/ProductCard";
import { company } from "@/config/company";
import {
  GROUPS,
  hasActiveFilters,
  hrefFor,
  parseFilters,
  type Group,
  type ProductFilters as Filters,
} from "@/features/products/filters";
import { listFacets, matchingIds, searchProducts } from "@/features/products/queries";
import { ProductFiltersPanel, SortSelect } from "./ProductFilters";

export const metadata: Metadata = {
  title: "All products",
  description: "Grain and pulses, fertilizers and construction materials from Maa Sarswati, Nawada. Ask for today’s rate on WhatsApp.",
};

const whatsapp = (text: string) => `${company.whatsappHref}?text=${encodeURIComponent(text)}`;

export default async function ProductsPage({ searchParams }: PageProps<"/products">) {
  const raw = await searchParams;
  const facets = await listFacets();
  if (!facets.ok) return <Shell><ErrorState /></Shell>;

  const { universe, rows } = facets.data;
  const filters = parseFilters(raw, universe);
  const [list, matched] = await Promise.all([searchProducts(filters), filters.q ? matchingIds(filters.q) : null]);
  if (!list.ok || (matched && !matched.ok)) return <Shell filters={filters}><ErrorState /></Shell>;

  // Option counts: only products that match the search words are counted.
  const matchSet = matched && matched.ok ? new Set(matched.data) : null;
  const countRows = matchSet ? rows.filter((r) => matchSet.has(r.id)) : rows;
  const products = list.data;
  const active = hasActiveFilters(filters);

  const chips: { key: string; label: string; href: string }[] = [];
  if (filters.q) chips.push({ key: "q", label: `Search: ${filters.q}`, href: hrefFor({ ...filters, q: "" }) });
  for (const g of GROUPS) {
    for (const v of filters[g]) {
      const label = universe[g].find((o) => o.value === v)?.label ?? v;
      chips.push({ key: `${g}-${v}`, label, href: hrefFor({ ...filters, [g]: filters[g].filter((x) => x !== v) }) });
    }
  }
  const clearAll = hrefFor({ ...filters, q: "", division: [], type: [], unit: [] });

  return (
    <Shell filters={filters}>
      <div className="px-page grid gap-8 py-8 lg:grid-cols-[280px_1fr] lg:gap-12 lg:py-12">
        <aside aria-label="Filters" className="lg:sticky lg:top-24 lg:self-start">
          <ProductFiltersPanel filters={filters} rows={countRows.map(({ id, division, type, units }) => ({ id, division, type, units }))} universe={universe} total={products.length} />
        </aside>

        <section aria-labelledby="results-h" className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="results-h" role="status" className="text-[20px] font-semibold">
              {products.length} {products.length === 1 ? "product" : "products"}
            </h2>
            <SortSelect filters={filters} />
          </div>

          {chips.length > 0 && (
            <ul aria-label="Chosen filters" className="mt-4 flex flex-wrap items-center gap-2">
              {chips.map((c) => (
                <li key={c.key}>
                  <Link
                    href={c.href}
                    scroll={false}
                    aria-label={`Remove ${c.label}`}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-white px-4 text-[16px] font-semibold no-underline hover:border-forest"
                  >
                    {c.label} <span aria-hidden="true">×</span>
                  </Link>
                </li>
              ))}
              <li>
                <Link href={clearAll} scroll={false} className="inline-flex min-h-11 items-center px-3 font-semibold underline underline-offset-4">
                  Clear all
                </Link>
              </li>
            </ul>
          )}

          {products.length === 0 ? (
            <div className="mt-8 rounded-[22px] border border-line bg-white p-8">
              <h3 className="font-display text-[28px] font-semibold">No product found</h3>
              <p className="mt-2 max-w-[34em] text-[18px] leading-[1.6] text-[#3d4a42]">
                {active ? "Nothing matches these words and filters. Try fewer filters or another spelling." : "No products are listed right now."} You can also ask us on WhatsApp.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                {active && (
                  <Link href={clearAll} className="btn btn-marigold">
                    Clear all
                  </Link>
                )}
                <a href={whatsapp(filters.q ? `Hello, do you have ${filters.q}?` : "Hello, please send me today's rates.")} target="_blank" rel="noopener noreferrer" className="btn btn-ghost-dark">
                  Ask on WhatsApp
                </a>
              </div>
            </div>
          ) : (
            <ul className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((p) => (
                <li key={p.id}>
                  <ProductCard product={p} sizes="(min-width: 1280px) 28vw, (min-width: 640px) 45vw, 92vw" />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </Shell>
  );
}

/** Dark page head with the search box, then the page body. The search is a plain GET form, so it works without JavaScript. */
function Shell({ children, filters }: { children: React.ReactNode; filters?: Filters }) {
  const keep: [Group | "sort", string][] = filters
    ? [...GROUPS.flatMap((g) => filters[g].map((v) => [g, v] as [Group, string])), ...(filters.sort !== "popular" ? [["sort", filters.sort] as ["sort", string]] : [])]
    : [];
  return (
    <main id="main" className="bg-cream text-dark">
      <div className="on-dark bg-forest pt-[calc(72px+clamp(28px,4vw,56px))] pb-[clamp(28px,4vw,56px)] text-white lg:pt-[calc(84px+clamp(28px,4vw,56px))]">
        <div className="px-page">
          <h1 className="text-[clamp(34px,4.4vw,60px)] leading-[1.06] tracking-[-0.025em]">All products</h1>
          <p className="mt-3 max-w-[34em] text-[18px] leading-[1.6] text-cream-text">
            Search in English, Hindi or Hinglish. Rates change every day, so tap the button on a product and we send today’s rate on WhatsApp.
          </p>
          <form role="search" action="/products" method="get" className="mt-6 flex max-w-[40em] flex-col gap-3 sm:flex-row">
            {keep.map(([k, v]) => (
              <input key={`${k}-${v}`} type="hidden" name={k} value={v} />
            ))}
            <label htmlFor="q" className="sr-only">
              Search products
            </label>
            <input
              id="q"
              name="q"
              type="search"
              defaultValue={filters?.q ?? ""}
              maxLength={60}
              placeholder="Try gehu, गेहूं, khad, sariya"
              className="min-h-[52px] flex-1 rounded-full border border-transparent bg-white px-5 text-[18px] text-dark placeholder:text-[#5d6a63]"
            />
            <button type="submit" className="btn btn-marigold">
              Search
            </button>
          </form>
        </div>
      </div>
      {children}
    </main>
  );
}

function ErrorState() {
  return (
    <div className="px-page py-12">
      <div className="max-w-[40em] rounded-[22px] border border-line bg-white p-8">
        <h2 className="font-display text-[28px] font-semibold">The product list is not loading</h2>
        <p className="mt-2 text-[18px] leading-[1.6] text-[#3d4a42]">Please try again in a minute. Or message us on WhatsApp and we will send you what you need.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/products" className="btn btn-marigold">
            Try again
          </Link>
          <a href={whatsapp("Hello, please send me today's rates.")} target="_blank" rel="noopener noreferrer" className="btn btn-ghost-dark">
            Ask on WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
