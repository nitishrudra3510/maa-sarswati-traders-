import type { MetadataRoute } from "next";
import { listProducts } from "@/features/products/queries";
import { siteOrigin } from "@/lib/site-url";

/** Public pages only. Account, login, admin and /dev pages are left out on purpose. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteOrigin();
  const pages: MetadataRoute.Sitemap = [
    { url: `${base}/`, priority: 1 },
    { url: `${base}/products`, priority: 0.9 },
    { url: `${base}/quote`, priority: 0.7 },
  ];
  const products = await listProducts();
  if (!products.ok) return pages; // the pages above still help; products return on the next build
  return [...pages, ...products.data.map((p) => ({ url: `${base}/products/${p.slug}`, priority: 0.6 }))];
}
