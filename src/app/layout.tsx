import type { Metadata, Viewport } from "next";
import { Hind, Poppins } from "next/font/google";
import { Suspense } from "react";
import { RevealObserver } from "@/components/site/RevealObserver";
import "./globals.css";

// Poppins for headings, Hind for body. Both include Devanagari, so Hindi is as strong as English.
const poppins = Poppins({
  subsets: ["latin", "devanagari"],
  weight: ["600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

const hind = Hind({
  subsets: ["latin", "devanagari"],
  weight: ["400", "500", "600"],
  variable: "--font-hind",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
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
    <html lang="en" className={`${poppins.variable} ${hind.variable}`} suppressHydrationWarning>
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
