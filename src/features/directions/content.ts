/**
 * Shared content for the two design direction previews (/dev/design-a, /dev/design-b).
 * Confirmed facts only (handoff/docs/05-company-info.md). No invented numbers.
 */
import { divisions, products, productsIn, type DivisionId } from "@/config/catalogue";
import { company } from "@/config/company";

export { company, divisions, products, productsIn };

export const nav = [
  { label: "Products", href: "#products" },
  { label: "Services", href: "#products" },
  { label: "Farmers", href: "#products" },
  { label: "About", href: "#products" },
];

export const divisionCopy: Record<DivisionId, { title: string; text: string }> = {
  agri: {
    title: "Grain and pulses",
    text: "Bought from farmers and suppliers. Sold in trading lots, or by the bag to families.",
  },
  fert: {
    title: "Fertilizers",
    text: "For farmers before each season, and for khad shops that need regular stock.",
  },
  build: {
    title: "Construction materials",
    text: "From one bag for a repair to a truck for a full site.",
  },
};

export const whatsappRates = `${company.whatsappHref}?text=${encodeURIComponent("Hello, please send me today's rates.")}`;
