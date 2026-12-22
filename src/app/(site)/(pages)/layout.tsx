import { SiteHeader } from "@/components/site/SiteHeader";

/** Normal public pages get the full header (design SiteHeader). Put new pages in this folder. */
export default function PagesLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      {children}
    </>
  );
}
