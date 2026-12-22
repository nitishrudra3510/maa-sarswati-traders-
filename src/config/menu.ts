/**
 * One source for every menu: header, phone menu, bottom bar, help box and footer.
 *
 * A link shows on the live site only when its page exists. Add the route to `builtRoutes`
 * when you finish a page. In development, links to pages not built yet still show,
 * marked "soon", so the menu design can be checked.
 */
import { company } from "./company";
import { divisions, productsIn, type DivisionId } from "./catalogue";
import { isDev } from "@/lib/env";

export const builtRoutes = new Set<string>(["/"]);

export type MenuLink = {
  label: string;
  href: string;
  /** Hindi name shown beside or under the English one. */
  hi?: string;
  /** Tile colours for product links. */
  tile?: { bg: string; ink: string };
};

export type MenuGroup = { title: string; href?: string; links: MenuLink[] };
export type Menu = { label: string; groups: MenuGroup[] };

/** External links (tel:, https:) and on-page anchors always work. */
export function isBuilt(href: string) {
  if (/^(tel:|mailto:|https?:)/.test(href)) return true;
  const path = href.split("#")[0] || "/";
  return builtRoutes.has(path);
}

export const showUnbuilt = isDev;

export function canShow(href: string) {
  return isBuilt(href) || showUnbuilt;
}

function keep(links: MenuLink[]) {
  return links.filter((l) => canShow(l.href));
}

/** Drop links to pages that do not exist, then drop empty groups and menus. */
export function visibleMenus(menus: Menu[]): Menu[] {
  return menus
    .map((m) => ({
      ...m,
      groups: m.groups
        .map((g) => ({ ...g, href: g.href && canShow(g.href) ? g.href : undefined, links: keep(g.links) }))
        .filter((g) => g.links.length > 0 || g.href),
    }))
    .filter((m) => m.groups.length > 0);
}

export function visibleLinks(links: MenuLink[]) {
  return keep(links);
}

const divisionHref = (id: DivisionId) => `/products/${divisions.find((d) => d.id === id)!.slug}`;

const productGroup = (id: DivisionId): MenuGroup => ({
  title: divisions.find((d) => d.id === id)!.nameEn,
  href: divisionHref(id),
  links: productsIn(id).map((p) => ({
    label: p.nameEn,
    hi: p.nameHi,
    href: `/product/${p.slug}`,
    tile: { bg: p.tileBg, ink: p.tileInk },
  })),
});

/** Buying mode switch in the top row. */
export const modeLinks: MenuLink[] = [
  { label: "For business", href: "/business" },
  { label: "For home and farm", href: "/home-and-farm" },
];

/** Small links in the top row on desktop. */
export const utilityLinks: MenuLink[] = [
  { label: "Track enquiry", href: "/track" },
  { label: "Support", href: "/support" },
  { label: "Contact", href: "/contact" },
];

export const accountLinks: MenuLink[] = [
  { label: "Log in", href: "/login" },
  { label: "Create account", href: "/signup" },
];

export const searchAction = "/products";
export const listLink: MenuLink = { label: "Quote list", href: "/quote" };

/** Main menus with dropdowns (desktop row three, phone menu groups). */
export const mainMenus: Menu[] = [
  {
    label: "Products",
    groups: [
      productGroup("agri"),
      productGroup("fert"),
      productGroup("build"),
      {
        title: "Shop by",
        href: "/products",
        links: [
          { label: "Brands", href: "/brands" },
          { label: "Offers", href: "/offers" },
          { label: "Compare products", href: "/compare" },
          { label: "All products", href: "/products" },
        ],
      },
    ],
  },
  {
    label: "Solutions",
    groups: [
      {
        title: "For business",
        href: "/solutions",
        links: [
          { label: "Traders and mills", href: "/solutions" },
          { label: "Shops and dealers", href: "/solutions" },
          { label: "Contractors", href: "/solutions" },
        ],
      },
      {
        title: "For home and farm",
        href: "/home-and-farm",
        links: [
          { label: "Building a house", href: "/house-guide" },
          { label: "Farmers", href: "/crop-calendar" },
          { label: "Families", href: "/home-and-farm" },
        ],
      },
      {
        title: "Services",
        href: "/services",
        links: [
          { label: "Bulk supply", href: "/services" },
          { label: "Site delivery", href: "/services" },
          { label: "Samples", href: "/services" },
          { label: "Monthly supply", href: "/services" },
          { label: "Material list help", href: "/services" },
        ],
      },
      {
        title: "Proof",
        href: "/quality",
        links: [
          { label: "Quality checks", href: "/quality" },
          { label: "Completed supplies", href: "/projects" },
          { label: "Reviews", href: "/reviews" },
        ],
      },
    ],
  },
  {
    label: "Farmers",
    groups: [
      {
        title: "Sell to us",
        href: "/sell-your-crop",
        links: [
          { label: "Sell your crop", href: "/sell-your-crop" },
          { label: "Rates for farmers", href: "/rates" },
        ],
      },
      {
        title: "Buy for the field",
        href: "/products/fertilizers",
        links: [
          { label: "Seeds", href: "/products/agricultural-products" },
          { label: "Fertilizers", href: "/products/fertilizers" },
        ],
      },
      {
        title: "Learn",
        href: "/crop-calendar",
        links: [
          { label: "Crop calendar", href: "/crop-calendar" },
          { label: "Farming guides", href: "/guides" },
        ],
      },
    ],
  },
  {
    label: "Tools",
    groups: [
      {
        title: "Calculators",
        href: "/calculators",
        links: [
          { label: "Weight and cost", href: "/calculators" },
          { label: "Land area", href: "/calculators" },
          { label: "Moisture", href: "/calculators" },
          { label: "Instalment", href: "/calculators" },
        ],
      },
      {
        title: "Check",
        href: "/delivery-areas",
        links: [
          { label: "Delivery areas", href: "/delivery-areas" },
          { label: "Compare products", href: "/compare" },
          { label: "Track enquiry", href: "/track" },
        ],
      },
      {
        title: "Take away",
        href: "/downloads",
        links: [
          { label: "Downloads", href: "/downloads" },
          { label: "Guides", href: "/guides" },
        ],
      },
    ],
  },
  {
    label: "Company",
    groups: [
      {
        title: "About",
        href: "/about",
        links: [
          { label: "About us", href: "/about" },
          { label: "People and godown", href: "/gallery" },
          { label: "Quality", href: "/quality" },
        ],
      },
      {
        title: "Join us",
        href: "/become-a-dealer",
        links: [
          { label: "Become a dealer", href: "/become-a-dealer" },
          { label: "Careers", href: "/careers" },
        ],
      },
      {
        title: "Updates",
        href: "/news",
        links: [
          { label: "News", href: "/news" },
          { label: "Completed supplies", href: "/projects" },
        ],
      },
    ],
  },
];

/** Plain links after the dropdowns. */
export const topLinks: MenuLink[] = [
  { label: "Today’s rates", href: "/rates" },
  { label: "Offers", href: "/offers" },
  { label: "Help", href: "/help" },
];

/** Sections of the front page (Welcome design header). */
// Only sections that exist on the front page today. Add each new section here when it is built.
export const frontPageLinks: MenuLink[] = [{ label: "What we supply", href: "/#divisions" }];

export const contactLinks: MenuLink[] = [
  { label: `Call ${company.phoneDisplay}`, href: company.phoneHref },
  { label: "WhatsApp us", href: company.whatsappHref },
];

/** Bottom bar under 700px. */
export const bottomBar = [
  { label: "Home", href: "/", icon: "home" },
  { label: "Products", href: "/products", icon: "grid" },
  { label: "Ask AI", href: "/ask", icon: "chat" },
  { label: "My list", href: "/my-list", icon: "list" },
  { label: "Call", href: company.phoneHref, icon: "phone" },
] as const;

/** Floating help box (desktop). */
export const helpLinks: MenuLink[] = [
  { label: "Ask AI", href: "/ask" },
  { label: "Get a price", href: "/quote" },
  { label: "Where is my order?", href: "/track" },
  { label: "Complaint or return", href: "/support" },
  { label: "Ask us to call back", href: "/contact" },
];

export const footerColumns: MenuGroup[] = [
  {
    title: "Buy",
    links: [
      { label: "Agricultural products", href: "/products/agricultural-products" },
      { label: "Fertilizers", href: "/products/fertilizers" },
      { label: "Construction materials", href: "/products/construction-materials" },
      { label: "Brands", href: "/brands" },
      { label: "Offers", href: "/offers" },
      { label: "Today’s rates", href: "/rates" },
    ],
  },
  {
    title: "Solutions",
    links: [
      { label: "For your business", href: "/solutions" },
      { label: "House guide", href: "/house-guide" },
      { label: "Crop calendar", href: "/crop-calendar" },
      { label: "Services", href: "/services" },
      { label: "Calculators", href: "/calculators" },
      { label: "Downloads", href: "/downloads" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Overview", href: "/" },
      { label: "About us", href: "/about" },
      { label: "Quality", href: "/quality" },
      { label: "Completed supplies", href: "/projects" },
      { label: "Reviews", href: "/reviews" },
      { label: "News", href: "/news" },
      { label: "Careers", href: "/careers" },
    ],
  },
  {
    title: "Work with us",
    links: [
      { label: "Request a quote", href: "/quote" },
      { label: "Sell your crop", href: "/sell-your-crop" },
      { label: "Become a dealer", href: "/become-a-dealer" },
      { label: "Delivery areas", href: "/delivery-areas" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Help", href: "/help" },
      { label: "Complaint or return", href: "/support" },
      { label: "Track enquiry", href: "/track" },
      { label: "Pay safely", href: "/pay-safely" },
      { label: "Privacy and terms", href: "/privacy-and-terms" },
    ],
  },
];
