import { BottomBar } from "@/components/site/BottomBar";
import { HelpBox } from "@/components/site/HelpBox";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";

/** Dev pages show the full header and footer so they can be checked. */
export default function DevLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      {children}
      <SiteFooter />
      <HelpBox />
      <BottomBar />
    </>
  );
}
