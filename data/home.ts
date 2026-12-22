/**
 * Home page content. Platform cards link to the feature pages; the figures
 * inside their small interfaces are demo data and are labelled as such.
 */

export const HOME_STATS = [
  { value: "50,000+", label: "Vehicles tracked" },
  { value: "99.9%", label: "Platform uptime" },
  { value: "18%", label: "Average fuel savings" },
  { value: "42%", label: "Safety improvement" },
] as const;

export const BAND_WORDS = ["Live tracking", "Fuel", "Cold chain", "Driver safety", "Dash cam", "Routes", "Alerts", "Rent360"] as const;

export type PlatformId = "tracking" | "fuel" | "temperature" | "safety" | "alerts" | "routes";

export const PLATFORM: { id: PlatformId; name: string; title: string; body: string; href: string }[] = [
  {
    id: "tracking",
    name: "Live tracking",
    title: "See every vehicle, right now.",
    body: "Position, speed, ignition and stops for the whole fleet on one map, with geofences around the places that matter.",
    href: "/features/live-tracking",
  },
  {
    id: "fuel",
    name: "Fuel monitoring",
    title: "Know where every litre went.",
    body: "Tank level against distance, with refills logged and sudden drops flagged the moment they happen.",
    href: "/features/fuel-monitoring",
  },
  {
    id: "temperature",
    name: "Temperature monitoring",
    title: "A cold chain you can prove.",
    body: "Cargo temperature recorded for the whole trip, with door events and an alert when it leaves the range.",
    href: "/features/temperature-monitoring",
  },
  {
    id: "safety",
    name: "Driver safety",
    title: "Coach the driver, not the incident.",
    body: "Harsh braking, overspeed and idling roll up into a score per driver, so coaching starts before a claim does.",
    href: "/features/driver-safety",
  },
  {
    id: "alerts",
    name: "Smart alerts",
    title: "The right alert, to the right person.",
    body: "Rules for speed, zones, fuel, temperature and hours. Each alert goes to the team that can act on it.",
    href: "/features/smart-alerts",
  },
  {
    id: "routes",
    name: "Route optimization",
    title: "Same stops. Fewer kilometres.",
    body: "Stops are sequenced for distance and time windows, and planned routes are compared with what was driven.",
    href: "/features/route-optimization",
  },
];

export const INDUSTRIES = [
  { title: "Logistics", body: "Streamline fleet operations, optimize routes, and deliver more with real-time visibility.", image: "/industry-truck.avif" },
  { title: "School transport", body: "Improve student safety with live tracking, route history, alerts, and controlled access.", image: "/industry-school-bus.avif" },
  { title: "Employee transport", body: "Manage employee mobility with reliable trip visibility, safety alerts, and route monitoring.", image: "/industry-employee-bus.avif" },
  { title: "Construction", body: "Monitor assets on site, track equipment utilization, and improve project productivity.", image: "/industry-construction.avif" },
  { title: "Delivery operations", body: "Improve on-time performance, reduce delays, and ensure every delivery counts.", image: "/industry-delivery-van.avif" },
  { title: "Rental fleets", body: "Track vehicle availability, usage, movement, and operational health across locations.", image: "/industry-car-rental.avif" },
  { title: "Mining", body: "Monitor heavy vehicles, improve safety, and track productivity in remote environments.", image: "/industry-mining.avif" },
  { title: "Cold chain", body: "Protect temperature-sensitive logistics with route visibility and real-time alerts.", image: "/industry-cold-chain.avif" },
  { title: "Public transport", body: "Improve passenger operations with live vehicle tracking and route intelligence.", image: "/industry-public-transport.avif" },
  { title: "Emergency services", body: "Enable faster response coordination with live fleet visibility and location intelligence.", image: "/industry-emergency.avif" },
] as const;

export const AI_CAPABILITIES = [
  { title: "Anomaly detection", body: "Surface unusual trips, fuel variance, route deviations, or device signals before they become serious issues." },
  { title: "Risk scoring", body: "Rank driver and vehicle risk using safety events, speed behavior, and full operational context." },
  { title: "Maintenance readiness", body: "Organize usage and health data so teams can prepare for predictive maintenance workflows." },
  { title: "Smart recommendations", body: "Convert raw fleet data into practical next actions for safety, utilization, routing, and cost control." },
  { title: "Performance benchmarking", body: "Compare drivers, vehicles, routes, and branches to identify top performers and improvement areas." },
  { title: "Predictive safety", body: "Identify high-risk behavior patterns before accidents happen with proactive driver coaching triggers." },
] as const;
