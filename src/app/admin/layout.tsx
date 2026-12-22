import type { Metadata } from "next";

// Admin pages stay out of search engines (the proxy also sends X-Robots-Tag).
export const metadata: Metadata = {
  title: { absolute: "Admin | Maa Sarswati" },
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return <div className="min-h-dvh bg-cream text-ink">{children}</div>;
}
