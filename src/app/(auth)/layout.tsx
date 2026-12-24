import type { Metadata } from "next";

// Account pages are for the person only: keep them out of search engines.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return children;
}
