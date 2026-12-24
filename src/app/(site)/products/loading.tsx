/** Shown while the product list loads. Same layout as the page, so nothing jumps. */
export default function Loading() {
  return (
    <main id="main" className="bg-cream" aria-busy="true">
      <div className="bg-forest pt-[calc(72px+clamp(28px,4vw,56px))] pb-[clamp(28px,4vw,56px)] lg:pt-[calc(84px+clamp(28px,4vw,56px))]">
        <div className="px-page">
          <p className="text-[clamp(34px,4.4vw,60px)] leading-[1.06] font-semibold text-white">All products</p>
        </div>
      </div>
      <div className="px-page py-8 lg:py-12">
        <p role="status" className="text-[18px] font-semibold text-[#3d4a42]">
          Loading products…
        </p>
        <ul className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3" aria-hidden="true">
          {Array.from({ length: 6 }, (_, i) => (
            <li key={i} className="h-[380px] animate-pulse rounded-[22px] border border-line bg-sand-soft" />
          ))}
        </ul>
      </div>
    </main>
  );
}
