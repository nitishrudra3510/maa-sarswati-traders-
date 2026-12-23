import { FrontHeader } from "@/components/site/FrontHeader";
import "@/features/front/front.css";

/** About, contact, privacy and terms: same header as /products and /quote. */
export default function InfoLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <FrontHeader solid />
      {children}
    </>
  );
}
