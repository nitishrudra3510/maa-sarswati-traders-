import type { Metadata } from "next";
import { FrontHeader } from "@/components/site/FrontHeader";
import "@/features/front/front.css";

export const metadata: Metadata = { title: "My account", robots: { index: false, follow: false } };

export default function AccountLayout({ children }: LayoutProps<"/account">) {
  return (
    <>
      <FrontHeader solid />
      {children}
    </>
  );
}
