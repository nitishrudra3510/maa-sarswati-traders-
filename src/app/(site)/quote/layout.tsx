import { FrontHeader } from "@/components/site/FrontHeader";
import "@/features/front/front.css";

export default function QuoteLayout({ children }: LayoutProps<"/quote">) {
  return (
    <>
      <FrontHeader solid />
      {children}
    </>
  );
}
