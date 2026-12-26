import { COMPANY } from "@/data/company";
import { COMPANY_LINKS } from "@/data/site";
import { REPORT_CATEGORIES, REPORT_TOTAL } from "./reports/catalogue";

/** A search for the address as written, so the link needs no coordinates of its own. */
export const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(COMPANY.addressLines.join(", "))}`;

export interface PageLink {
  href: string;
  name: string;
  /** One line under the name. */
  line: string;
}

export const ABOUT: PageLink = { href: "/about", name: "About", line: "Who builds LAS Mobility" };

/** Name and line as the site menus print them; the words here stand in only if the menu entry is ever removed. */
const fromMenu = (href: string, name: string, line: string): PageLink => {
  const link = COMPANY_LINKS.find((c) => c.href === href);
  return { href, name: link?.name ?? name, line: link?.line ?? line };
};

export const MISSION = fromMenu("/about/mission", "Mission", "What we are here to do");
export const TECHNOLOGY = fromMenu("/about/technology", "Technology", "From the vehicle to your screen");
/** The count in the line comes from the catalogue, so the page and the menus cannot disagree without it showing here. */
export const REPORTS_PAGE = fromMenu(
  "/about/fleet-intelligence",
  "Reports and analytics",
  `${REPORT_TOTAL} standard reports in ${REPORT_CATEGORIES.length === 9 ? "nine" : REPORT_CATEGORIES.length} categories`,
);
export const WHY = fromMenu("/about/why-las-mobility", "Why LAS Mobility", "What is different, and how to check it");
export const PARTNERS = fromMenu("/about/partners", "Partners", "Trackers we support and how to work with us");
export const CAREERS = fromMenu("/careers", "Careers", "Open roles");
export const CONTACT = fromMenu("/contact", "Contact", "Phone, email, address");

/** Pages outside About that these pages hand over to. Names as the footer prints them. */
export const AI_PAGE: PageLink = { href: "/ai-intelligence", name: "AI in the product", line: "Five analysis screens and a chat assistant" };
export const PLANNED_PAGE: PageLink = { href: "/coming-soon", name: "What is planned", line: "Planned, and not in the product today" };
export const FEATURES_HUB: PageLink = { href: "/features", name: "Features", line: "What the fleet platform does, feature by feature" };
export const RENT360_PAGE: PageLink = { href: "/rent360", name: "Rent360", line: "The rental desk on the same platform" };

/** The five pages under About, in reading order. */
export const ABOUT_PAGES: PageLink[] = [MISSION, TECHNOLOGY, REPORTS_PAGE, WHY, PARTNERS];

/** The breadcrumb every page under About starts with. */
export const ABOUT_TRAIL = [{ href: ABOUT.href, label: ABOUT.name }];

/** The 12 languages of the product, in the order its language menu lists them. Arabic is set right to left. */
export const LANGUAGES = [
  "English",
  "Hindi",
  "Tamil",
  "Kannada",
  "Telugu",
  "Arabic",
  "French",
  "Spanish",
  "German",
  "Portuguese",
  "Bahasa Indonesia",
  "Turkish",
] as const;

/**
 * A small count as a word, for copy that is computed from a list ("three
 * makes"). With `capital`, it can open a sentence ("Seven things").
 */
export const countWord = (n: number, capital = false): string => {
  const word = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"][n] ?? String(n);
  return capital ? word.charAt(0).toUpperCase() + word.slice(1) : word;
};
