import type { Metadata } from "next";
import { Suspense } from "react";
import { FrontHeader } from "@/components/site/FrontHeader";
import "@/features/front/front.css";

export const metadata: Metadata = { title: "My account", robots: { index: false, follow: false } };

export default function AccountLayout({ children }: LayoutProps<"/account">) {
  return (
    <>
      {/* The header reads the page address in the browser; with an enquiry id in the address that must stream in. */}
      <Suspense fallback={null}>
        <FrontHeader solid />
      </Suspense>
      {children}
    </>
  );
}
