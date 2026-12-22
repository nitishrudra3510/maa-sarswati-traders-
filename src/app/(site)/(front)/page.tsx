import { Divisions } from "@/features/front/Divisions";
import { Hero } from "@/features/front/Hero";
import "@/features/front/front.css";

/**
 * Front page, Harvest direction. Built section by section (owner plan):
 * 1 hero, 2 divisions. Next: products, farm to site, who we serve, sell your crop,
 * why us, visit our shop, final action.
 */
export default function FrontPage() {
  return (
    <main id="main">
      <Hero />
      <Divisions />
    </main>
  );
}
