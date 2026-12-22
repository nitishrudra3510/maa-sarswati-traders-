import { BottomBar } from "@/components/site/BottomBar";
import { HelpBox } from "@/components/site/HelpBox";
import { SiteFooter } from "@/components/site/SiteFooter";

/** Shared parts of every public page. Each child group adds its own header. */
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      {children}
      <SiteFooter />
      <HelpBox />
      <BottomBar />
    </>
  );
}
