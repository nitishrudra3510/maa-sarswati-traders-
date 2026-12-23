import type { Metadata, Viewport } from "next";
import { Hind, Poppins } from "next/font/google";
import { Suspense } from "react";
import { RevealObserver } from "@/components/site/RevealObserver";
import { siteOrigin } from "@/lib/site-url";
import "./globals.css";

// Poppins for headings, Hind for body. Both have Devanagari, so Hindi is as strong as English.
// Latin is preloaded. Devanagari is a separate font that is NOT preloaded: Next would otherwise preload five
// 40 KB Hindi files with the first request, and on a slow phone they delay the first paint. The browser
// fetches them only for Hindi characters (unicode-range), as soon as the CSS shows they are needed.
const poppins = Poppins({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-poppins", display: "swap" });
const poppinsHi = Poppins({ subsets: ["devanagari"], weight: ["600", "700"], variable: "--font-poppins-hi", display: "swap", preload: false });
const hind = Hind({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-hind", display: "swap" });
const hindHi = Hind({ subsets: ["devanagari"], weight: ["400", "500", "600"], variable: "--font-hind-hi", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin()),
  title: { default: "Maa Sarswati Pvt. Ltd.", template: "%s | Maa Sarswati Pvt. Ltd." },
  description: "Grain, fertilizers and construction materials from Nawada, Bihar.",
};

export const viewport: Viewport = {
  themeColor: "#12372a",
  viewportFit: "cover",
};

// Marks that JS runs, before first paint. Scroll reveal only hides content when this class is set,
// so with JS off everything stays visible.
const jsFlag =
  "if('IntersectionObserver' in window){document.documentElement.classList.add('js')}";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${poppins.variable} ${poppinsHi.variable} ${hind.variable} ${hindHi.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: jsFlag }} />
      </head>
      <body>
        {children}
        <Suspense fallback={null}>
          <RevealObserver />
        </Suspense>
      </body>
    </html>
  );
}
