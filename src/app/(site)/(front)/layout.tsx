import { FrontHeader } from "@/components/site/SiteHeader";

export default function FrontLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <FrontHeader />
      {children}
    </>
  );
}
