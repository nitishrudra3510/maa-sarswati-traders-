/**
 * One source for every link: header, phone menu, footer, bottom bar and help box.
 * Contact details live in `company.ts`.
 *
 * A link to a page shows on the live site only when that page exists. Add the route to
 * `builtRoutes` when you finish a page. In development, links to pages not built yet still
 * show, marked "soon". On-page anchors (#products) and tel:, mailto:, https: always work.
 */
import { company } from "./company";
import { divisions } from "./catalogue";
import { isDev } from "@/lib/env";

export const builtRoutes = new Set<string>(["/", "/products", "/quote", "/login", "/signup", "/forgot-password", "/reset-password", "/account", "/account/enquiries", "/account/profile", "/about", "/contact", "/privacy", "/terms"]);

export type MenuLink = {
  label: string;
  href: string;
  /** Hindi name shown beside or under the English one. */
  hi?: string;
};

export function isBuilt(href: string) {
  if (/^(tel:|mailto:|https?:)/.test(href)) return true;
  const path = href.split("#")[0] || "/";
  return builtRoutes.has(path);
}

export const showUnbuilt = isDev;

export function canShow(href: string) {
  return isBuilt(href) || showUnbuilt;
}

export function visibleLinks(links: MenuLink[]) {
  return links.filter((l) => canShow(l.href));
}

/** Sections of the front page. Header, phone menu and footer all use this list. */
export const frontPageLinks: MenuLink[] = [
  { label: "Products", hi: "उत्पाद", href: "/products" },
  { label: "How it works", hi: "हमारा तरीका", href: "/#farm-to-site" },
  { label: "Sell your crop", hi: "अपनी फसल बेचें", href: "/#sell-your-crop" },
  { label: "Visit us", hi: "दुकान पर आइए", href: "/#visit-shop" },
];

/** Company pages for the footer. */
export const companyLinks: MenuLink[] = [
  { label: "About us", href: "/about" },
  { label: "Contact us", href: "/contact" },
  { label: "Privacy", href: "/privacy" },
  { label: "Terms of use", href: "/terms" },
];

/** The three divisions, as plain names for the footer. */
export const divisionNames: string[] = divisions.map((d) => d.nameEn);

export const callLink: MenuLink = { label: "Call", hi: "फ़ोन करें", href: company.phoneHref };
export const whatsappLink: MenuLink = { label: "WhatsApp", hi: "व्हाट्सऐप", href: company.whatsappHref };
export const quoteLink: MenuLink = { label: "Get a quote", href: "/quote" };
export const loginLink: MenuLink = { label: "Log in", href: "/login" };
export const signupLink: MenuLink = { label: "Create account", href: "/signup" };
export const accountLink: MenuLink = { label: "My account", href: "/account" };

/** Bottom bar under 700px. */
export const bottomBar = [
  { label: "Home", href: "/", icon: "home" },
  { label: "Products", href: "/products", icon: "grid" },
  { label: "Ask AI", href: "/ask", icon: "chat" },
  { label: "My list", href: "/quote", icon: "list" },
  { label: "Call", href: company.phoneHref, icon: "phone" },
] as const;

/** Floating help box (desktop). */
export const helpLinks: MenuLink[] = [
  { label: "Ask AI", href: "/ask" },
  { label: "Get a price", href: "/quote" },
  { label: "Where is my order?", href: "/track" },
  { label: "Complaint or return", href: "/support" },
  { label: "Contact us", href: "/contact" },
];
