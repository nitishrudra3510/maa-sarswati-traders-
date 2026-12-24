/** Public address of the site, no trailing slash. Localhost is only the fallback for development. */
export const siteOrigin = () => (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
