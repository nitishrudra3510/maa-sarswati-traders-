import { Divisions } from "@/features/front/Divisions";
import { Products } from "@/features/front/Products";
import { FarmToSite } from "@/features/front/FarmToSite";
import { WhoWeServe } from "@/features/front/WhoWeServe";
import { SellYourCrop } from "@/features/front/SellYourCrop";
import { WhyUs } from "@/features/front/WhyUs";
import { VisitShop } from "@/features/front/VisitShop";
import { FinalAction } from "@/features/front/FinalAction";
import { Hero } from "@/features/front/Hero";
import "@/features/front/front.css";

/**
 * Front page, Harvest direction. Built section by section (owner plan):
 * 1 hero, 2 divisions, 3 products, 4 farm to site, 5 who we serve, 6 sell your crop. 7 why us, 8 visit our shop, 9 final action.
 */
export default function FrontPage() {
  return (
    <main id="main">
      <Hero />
      <Divisions />
      <Products />
      <FarmToSite />
      <WhoWeServe />
      <SellYourCrop />
      <WhyUs />
      <VisitShop />
      <FinalAction />
    </main>
  );
}
