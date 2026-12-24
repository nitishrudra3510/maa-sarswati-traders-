import { FrontHeader } from "@/components/site/FrontHeader";
import "@/features/front/front.css";

export default function ProductsLayout({ children }: LayoutProps<"/products">) {
  return (
    <>
      <FrontHeader solid />
      {children}
    </>
  );
}
