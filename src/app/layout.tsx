import type { Metadata, Viewport } from "next";
import { Anek_Latin, Baloo_2 } from "next/font/google";
import { Suspense } from "react";
import { RevealObserver } from "@/components/site/RevealObserver";
import "./globals.css";

const anek = Anek_Latin({
  subsets: ["latin", "latin-ext"],
  weight: "variable",
  variable: "--font-anek",
  display: "swap",
});

// Devanagari subset so Hindi names render in Baloo 2, not a fallback font.
const baloo = Baloo_2({
  subsets: ["devanagari", "latin"],
  weight: "variable",
  variable: "--font-baloo",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Maa Sarswati Pvt. Ltd.", template: "%s | Maa Sarswati Pvt. Ltd." },
  description: "Grain, fertilizers and construction materials from Nawada, Bihar.",
};

export const viewport: Viewport = {
  themeColor: "#16306b",
  viewportFit: "cover",
};

// Marks that JS runs, before first paint. Scroll reveal only hides content when this class is set,
// so with JS off everything stays visible.
const jsFlag =
  "if('IntersectionObserver' in window){document.documentElement.classList.add('js')}";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${anek.variable} ${baloo.variable}`} suppressHydrationWarning>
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
