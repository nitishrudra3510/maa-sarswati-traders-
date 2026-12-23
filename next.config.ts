import type { NextConfig } from "next";

const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname : null;

// A live (production) deployment must know its own address: canonical links, the sitemap and the links in
// signup and reset emails all use it. Preview deployments and local builds may use the localhost fallback.
if (process.env.VERCEL_ENV === "production") {
  const url = process.env.NEXT_PUBLIC_SITE_URL;
  let ok = false;
  try {
    ok = !!url && new URL(url).protocol === "https:" && !/^(localhost|127\.)/.test(new URL(url).hostname);
  } catch {}
  if (!ok) {
    throw new Error(
      "NEXT_PUBLIC_SITE_URL is missing or not valid for a production deployment. Set it in Vercel > Settings > Environment Variables " +
        "to the public https address, for example https://www.example.com (no path), then deploy again.",
    );
  }
}

// Content Security Policy. Next.js adds small inline scripts and styles, so 'unsafe-inline' is needed
// (a per-request nonce would make every page dynamic and slow). Images come from this site, data/blob
// and the Supabase public storage; the browser talks to Supabase for sign-in.
const isDev = process.env.NODE_ENV !== "production";
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob:${supabaseHost ? ` https://${supabaseHost}` : ""}`,
  "font-src 'self' data:",
  `connect-src 'self'${supabaseHost ? ` https://${supabaseHost} wss://${supabaseHost}` : ""}${isDev ? " ws: http://localhost:*" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  headers: async () => [{ source: "/:path*", headers: securityHeaders }],
  cacheComponents: true,
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [70, 75],
    remotePatterns: supabaseHost ? [{ protocol: "https", hostname: supabaseHost, pathname: "/storage/v1/object/public/**" }] : [],
  },
  // Product photos are sent through server actions: up to 5 MB each, plus form overhead.
  experimental: { serverActions: { bodySizeLimit: "6mb" } },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
