/**
 * One source for navigation, the footer, the sitemap and page metadata.
 * Feature names and lines describe what the product does today (checked in
 * the product source; see V2-PLAN.md section 5). Do not add claims here.
 */

export const SITE = {
  url: "https://lasmobility.com",
  name: "LAS Mobility",
  /** Shown after page titles and in search results. */
  tagline: "Fleet tracking and rental management",
  description:
    "LAS Mobility shows every vehicle live, records every trip, fill and alert, and lets authorised staff immobilize a parked vehicle remotely. Rent360 runs the rental desk on the same platform.",
  /** The product app. The website has no login of its own. */
  appLoginUrl: `${process.env.NEXT_PUBLIC_APP_URL ?? "https://lasmobility-web.vercel.app"}/login`,
} as const;

export type VehicleKind =
  | "truck"
  | "reefer"
  | "bus"
  | "van"
  | "schoolbus"
  | "tipper"
  | "pickup"
  | "suv"
  | "ambulance"
  | "car"
  | "tanker";

export interface FeatureLink {
  slug: string;
  href: string;
  name: string;
  /** One line for menus and lists. */
  line: string;
  /** Where the feature lives on the vehicle, for the cutaway. */
  part: "tracker" | "tank" | "cargo" | "camera" | "driver" | "engine" | "platform";
  status: "live" | "planned";
}

export const FEATURES: FeatureLink[] = [
  { slug: "live-tracking", href: "/features/live-tracking", name: "Live tracking", line: "Where every vehicle is, right now", part: "tracker", status: "live" },
  { slug: "route-analytics", href: "/features/route-analytics", name: "Trips and replay", line: "Replay any trip, see every stop", part: "tracker", status: "live" },
  { slug: "route-optimization", href: "/features/route-optimization", name: "Routes and checkpoints", line: "Plan the route, see where the drive left it", part: "platform", status: "live" },
  { slug: "smart-alerts", href: "/features/smart-alerts", name: "Alerts", line: "23 alert types, from overspeed to fuel theft", part: "platform", status: "live" },
  { slug: "driver-safety", href: "/features/driver-safety", name: "Driver safety", line: "A score per driver, from the way they drive", part: "driver", status: "live" },
  { slug: "driver-identification", href: "/features/driver-identification", name: "Driver identification", line: "Know who drove, by key or card", part: "driver", status: "live" },
  { slug: "fuel-monitoring", href: "/features/fuel-monitoring", name: "Fuel monitoring", line: "Every fill and every drop in the tank", part: "tank", status: "live" },
  { slug: "temperature-monitoring", href: "/features/temperature-monitoring", name: "Temperature monitoring", line: "Cargo temperature for the whole trip", part: "cargo", status: "live" },
  { slug: "dash-cam-dvr", href: "/features/dash-cam-dvr", name: "Dash cam", line: "Planned: video beside the trip", part: "camera", status: "planned" },
];

export const featureBySlug = (slug: string) => FEATURES.find((f) => f.slug === slug);

export interface ProblemLink {
  id: string;
  href: string;
  name: string;
  line: string;
}

/** Solutions are organised by the problem a visitor arrives with. */
export const PROBLEMS: ProblemLink[] = [
  { id: "fuel-cost", href: "/solutions#fuel-cost", name: "Fuel cost", line: "Fuel that is paid for but never burned" },
  { id: "safety", href: "/solutions#safety", name: "Unsafe driving", line: "Speeding and harsh driving nobody sees" },
  { id: "delays", href: "/solutions#delays", name: "Delays", line: "Late vehicles and nobody knows why" },
  { id: "theft", href: "/solutions#theft", name: "Theft and misuse", line: "Vehicles moving when they should not" },
  { id: "paperwork", href: "/solutions#paperwork", name: "Paperwork and downtime", line: "Expired documents and missed services" },
];

export interface OperationLink {
  slug: string;
  href: string;
  name: string;
  line: string;
}

/** The six operation pages that exist under /solutions. URLs are fixed. */
export const OPERATIONS: OperationLink[] = [
  { slug: "logistics-delivery", href: "/solutions/logistics-delivery", name: "Logistics and delivery", line: "Trucks between depots and customers" },
  { slug: "school-transport", href: "/solutions/school-transport", name: "School transport", line: "Buses on fixed morning and afternoon runs" },
  { slug: "employee-transport", href: "/solutions/employee-transport", name: "Employee transport", line: "Shift pick-ups and drops" },
  { slug: "enterprise-fleet", href: "/solutions/enterprise-fleet", name: "Enterprise fleet", line: "Many branches, one set of rules" },
  { slug: "delivery-operations", href: "/solutions/delivery-operations", name: "Delivery operations", line: "Vans with many drops a day" },
  { slug: "field-operations", href: "/solutions/field-operations", name: "Field operations", line: "Technicians moving between jobs" },
];

export interface IndustryLink {
  slug: string;
  href: string;
  name: string;
  line: string;
  vehicle: VehicleKind;
}

/** The eight industry pages. URLs are fixed. */
export const INDUSTRIES: IndustryLink[] = [
  { slug: "logistics-transport", href: "/industries/logistics-transport", name: "Logistics and transport", line: "Long-haul and regional freight", vehicle: "truck" },
  { slug: "last-mile-delivery", href: "/industries/last-mile-delivery", name: "Last-mile delivery", line: "Parcels and couriers in the city", vehicle: "van" },
  { slug: "education-transport", href: "/industries/education-transport", name: "Education transport", line: "School and campus buses", vehicle: "schoolbus" },
  { slug: "corporate-mobility", href: "/industries/corporate-mobility", name: "Corporate mobility", line: "Staff buses and office shuttles", vehicle: "bus" },
  { slug: "construction-assets", href: "/industries/construction-assets", name: "Construction and assets", line: "Tippers and site machines", vehicle: "tipper" },
  { slug: "field-service", href: "/industries/field-service", name: "Field service", line: "Service vehicles and technicians", vehicle: "pickup" },
  { slug: "government-fleets", href: "/industries/government-fleets", name: "Government fleets", line: "Departmental and civic vehicles", vehicle: "suv" },
  { slug: "specialized-fleets", href: "/industries/specialized-fleets", name: "Specialised fleets", line: "Ambulances and time-critical work", vehicle: "ambulance" },
];

export const COMPANY_LINKS = [
  { href: "/about", name: "About", line: "Who builds LAS Mobility" },
  { href: "/about/mission", name: "Mission", line: "What we are here to do" },
  { href: "/about/technology", name: "Technology", line: "From the vehicle to your screen" },
  { href: "/about/fleet-intelligence", name: "Reports and analytics", line: "46 standard reports in nine categories" },
  { href: "/about/why-las-mobility", name: "Why LAS Mobility", line: "What is different, and how to check it" },
  { href: "/about/partners", name: "Partners", line: "Trackers we support and how to work with us" },
  { href: "/careers", name: "Careers", line: "Open roles" },
  { href: "/contact", name: "Contact", line: "Phone, email, address" },
] as const;

export const LEGAL_LINKS = [
  { href: "/privacy", name: "Privacy policy" },
  { href: "/terms", name: "Terms of service" },
] as const;

/** Every indexable page, for the sitemap. */
export const ALL_ROUTES: { path: string; priority: number; changeFrequency: "weekly" | "monthly" | "yearly" }[] = [
  { path: "", priority: 1, changeFrequency: "weekly" },
  { path: "/features", priority: 0.9, changeFrequency: "monthly" },
  ...FEATURES.map((f) => ({ path: f.href, priority: 0.8, changeFrequency: "monthly" as const })),
  { path: "/rent360", priority: 0.9, changeFrequency: "monthly" },
  { path: "/solutions", priority: 0.8, changeFrequency: "monthly" },
  ...OPERATIONS.map((o) => ({ path: o.href, priority: 0.6, changeFrequency: "monthly" as const })),
  { path: "/industries", priority: 0.8, changeFrequency: "monthly" },
  ...INDUSTRIES.map((i) => ({ path: i.href, priority: 0.7, changeFrequency: "monthly" as const })),
  { path: "/ai-intelligence", priority: 0.8, changeFrequency: "monthly" },
  { path: "/about", priority: 0.6, changeFrequency: "monthly" },
  { path: "/about/mission", priority: 0.4, changeFrequency: "yearly" },
  { path: "/about/technology", priority: 0.5, changeFrequency: "yearly" },
  { path: "/about/fleet-intelligence", priority: 0.4, changeFrequency: "yearly" },
  { path: "/about/why-las-mobility", priority: 0.5, changeFrequency: "yearly" },
  { path: "/about/partners", priority: 0.5, changeFrequency: "yearly" },
  { path: "/careers", priority: 0.6, changeFrequency: "weekly" },
  { path: "/contact", priority: 0.8, changeFrequency: "yearly" },
  { path: "/coming-soon", priority: 0.3, changeFrequency: "monthly" },
  { path: "/experience", priority: 0.4, changeFrequency: "yearly" },
  { path: "/rent360/experience", priority: 0.4, changeFrequency: "yearly" },
  { path: "/privacy", priority: 0.2, changeFrequency: "yearly" },
  { path: "/terms", priority: 0.2, changeFrequency: "yearly" },
];
