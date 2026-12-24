import { FrontHeader } from "@/components/site/FrontHeader";

export default function FrontLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <FrontHeader />
      {children}
    </>
  );
}
