import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Maa Sarswati Pvt. Ltd.",
  description: "Grain, fertilizers and construction materials from Nawada, Bihar.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
