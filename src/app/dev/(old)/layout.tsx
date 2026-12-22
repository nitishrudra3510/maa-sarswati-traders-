import { BottomBar } from "@/components/site/BottomBar";
import { HelpBox } from "@/components/site/HelpBox";
import { SiteFooter } from "@/components/site/SiteFooter";

/** Dev pages show the footer so they can be checked. */
export default function DevLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <SiteFooter />
      <HelpBox />
      <BottomBar />
    </>
  );
}
