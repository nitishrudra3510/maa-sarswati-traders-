/**
 * Divisions and products, copied from the seed data in handoff/docs/04-database.sql.
 * Used by menus and the front page until products come from Supabase (step 7).
 */

export type DivisionId = "agri" | "fert" | "build";

export type Division = {
  id: DivisionId;
  nameEn: string;
  nameHi: string;
  slug: string;
  /** Division colour: anaaj gold, khad green, nirmaan navy. */
  bg: string;
  ink: string;
};

export const divisions: readonly Division[] = [
  { id: "agri", nameEn: "Agricultural products", nameHi: "अनाज", slug: "agricultural-products", bg: "#f5b81c", ink: "#1a2233" },
  { id: "fert", nameEn: "Fertilizers", nameHi: "खाद", slug: "fertilizers", bg: "#17693a", ink: "#ffffff" },
  { id: "build", nameEn: "Construction materials", nameHi: "निर्माण", slug: "construction-materials", bg: "#16306b", ink: "#ffffff" },
];

export type Product = {
  slug: string;
  division: DivisionId;
  nameEn: string;
  nameHi: string;
  tileBg: string;
  tileInk: string;
};

export const products: readonly Product[] = [
  { slug: "wheat", division: "agri", nameEn: "Wheat", nameHi: "गेहूं", tileBg: "#f5b81c", tileInk: "#1a2233" },
  { slug: "rice", division: "agri", nameEn: "Rice", nameHi: "चावल", tileBg: "#1b7a4b", tileInk: "#ffffff" },
  { slug: "moong", division: "agri", nameEn: "Moong", nameHi: "मूंग", tileBg: "#3f6f1d", tileInk: "#ffffff" },
  { slug: "chana", division: "agri", nameEn: "Chana", nameHi: "चना", tileBg: "#8a4b16", tileInk: "#ffffff" },
  { slug: "masoor", division: "agri", nameEn: "Masoor", nameHi: "मसूर", tileBg: "#b92d1d", tileInk: "#ffffff" },
  { slug: "arhar", division: "agri", nameEn: "Arhar / Toor dal", nameHi: "अरहर दाल", tileBg: "#f5b81c", tileInk: "#7a1a0e" },
  { slug: "seeds", division: "agri", nameEn: "Seeds", nameHi: "बीज", tileBg: "#17693a", tileInk: "#ffe28a" },
  { slug: "urea", division: "fert", nameEn: "Urea", nameHi: "यूरिया", tileBg: "#17699c", tileInk: "#ffffff" },
  { slug: "dap", division: "fert", nameEn: "DAP", nameHi: "डीएपी", tileBg: "#7a3d10", tileInk: "#ffffff" },
  { slug: "npk", division: "fert", nameEn: "NPK", nameHi: "एनपीके", tileBg: "#17693a", tileInk: "#ffffff" },
  { slug: "mixture", division: "fert", nameEn: "Mixture fertilizers", nameHi: "मिक्सचर खाद", tileBg: "#a3341f", tileInk: "#ffe28a" },
  { slug: "liquid", division: "fert", nameEn: "Liquid fertilizers", nameHi: "तरल खाद", tileBg: "#0f6f68", tileInk: "#ffffff" },
  { slug: "cement", division: "build", nameEn: "Cement", nameHi: "सीमेंट", tileBg: "#39445a", tileInk: "#ffffff" },
  { slug: "tmt", division: "build", nameEn: "TMT steel", nameHi: "सरिया", tileBg: "#f3e4bd", tileInk: "#16306b" },
  { slug: "pipes", division: "build", nameEn: "Pipes", nameHi: "पाइप", tileBg: "#17699c", tileInk: "#ffffff" },
  { slug: "electrical", division: "build", nameEn: "Electrical items", nameHi: "बिजली सामान", tileBg: "#b92d1d", tileInk: "#ffe28a" },
  { slug: "hardware", division: "build", nameEn: "Hardware", nameHi: "हार्डवेयर", tileBg: "#4a3b78", tileInk: "#ffffff" },
];

export function productsIn(division: DivisionId) {
  return products.filter((p) => p.division === division);
}

export function productBySlug(slug: string) {
  return products.find((p) => p.slug === slug);
}
