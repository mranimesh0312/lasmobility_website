/**
 * Prepared answers for the site's question box. Every statement here was
 * checked against the product (V2-PLAN.md section 5). The box does not
 * generate text: if no answer matches, it says so and offers a person.
 */
export interface ChatAnswer {
  id: string;
  question: string;
  /** Lower-case words that point to this answer. */
  keys: string[];
  answer: string;
  link?: { href: string; label: string };
  /** Offer the demo form after this answer. */
  offerDemo?: boolean;
}

export const CHAT_ANSWERS: ChatAnswer[] = [
  {
    id: "what",
    question: "What does LAS Mobility do?",
    keys: ["product", "platform", "overview", "about", "lasmobility", "software", "system"],
    answer:
      "It shows each vehicle live on a map, records every trip, and raises alerts for things like overspeed, fuel drops and leaving a geofence. Rent360 runs a rental desk on the same platform: quotations, bookings, agreements, inspections and invoices.",
    link: { href: "/features", label: "See the features" },
  },
  {
    id: "trackers",
    question: "Which trackers work with it?",
    keys: ["tracker", "trackers", "device", "devices", "hardware", "gps", "teltonika", "concox", "galileosky", "install"],
    answer:
      "Teltonika (Codec 8 and 8E), Concox GT06 and Galileosky trackers are supported today. Tell us your device model and we will confirm before you buy anything.",
    link: { href: "/about/partners", label: "Supported hardware" },
  },
  {
    id: "fuel",
    question: "How does fuel monitoring work?",
    keys: ["fuel", "diesel", "petrol", "tank", "refuel", "mileage", "siphon"],
    answer:
      "A level sensor in the tank reports through the tracker. The platform marks each refuel and each sudden drop, and compares fuel used with distance driven. It needs a fuel level sensor that is fitted and calibrated for that tank.",
    link: { href: "/features/fuel-monitoring", label: "Fuel monitoring" },
  },
  {
    id: "immobilize",
    question: "Can I stop a vehicle remotely?",
    keys: ["immobilize", "immobilise", "immobilizer", "stop", "cut", "engine", "stolen", "theft", "kill"],
    answer:
      "Yes, when the tracker is wired to an immobilizer relay. Only staff with that permission can send the command and every command is logged. The platform refuses it while the vehicle is moving with the ignition on.",
    link: { href: "/features/live-tracking", label: "Live tracking" },
  },
  {
    id: "alerts",
    question: "How do alerts reach me?",
    keys: ["alert", "alerts", "notification", "notifications", "sms", "whatsapp", "email", "notify"],
    answer:
      "Alerts appear in the web app and the mobile app. Automation rules can also send an email or call a webhook. SMS and WhatsApp alerts are not available today.",
    link: { href: "/features/smart-alerts", label: "Alerts" },
  },
  {
    id: "price",
    question: "What does it cost?",
    keys: ["price", "prices", "pricing", "cost", "costs", "plan", "plans", "quote", "rate", "subscription"],
    answer:
      "We do not publish a price list. The price depends on how many vehicles you run, the hardware you need and the modules you use. Send the short form and we will quote for your fleet.",
    offerDemo: true,
  },
  {
    id: "rent360",
    question: "What is Rent360?",
    keys: ["rent360", "rent", "rental", "rentals", "booking", "bookings", "lease", "leasing", "hire"],
    answer:
      "Rent360 is the rental side of the platform: quotations, hourly to monthly bookings, agreements, check-out and return inspections with photos, deposits, fines and invoices.",
    link: { href: "/rent360", label: "Rent360" },
  },
  {
    id: "ai",
    question: "What does the AI do?",
    keys: ["ai", "intelligence", "predict", "prediction", "assistant", "insight", "insights", "machine"],
    answer:
      "It reads the data your fleet already produces and points to what needs a look: drivers with risky patterns, vehicles using more fuel than usual, vehicles that sit idle. An assistant answers questions about your fleet in plain language. It does not act on its own; people decide.",
    link: { href: "/ai-intelligence", label: "AI in the product" },
  },
  {
    id: "app",
    question: "Is there a mobile app?",
    keys: ["app", "mobile", "android", "ios", "iphone", "phone"],
    answer: "Yes. One mobile app covers tracking, alerts and Rent360 tasks, for Android and iOS. Ask us for the current install link.",
  },
  {
    id: "languages",
    question: "Which languages does it support?",
    keys: ["language", "languages", "hindi", "tamil", "kannada", "telugu", "arabic", "french", "spanish", "translate"],
    answer:
      "Twelve: English, Hindi, Tamil, Kannada, Telugu, Arabic, French, Spanish, German, Portuguese, Indonesian and Turkish.",
  },
  {
    id: "reports",
    question: "What reports are there?",
    keys: ["report", "reports", "export", "pdf", "excel", "csv", "schedule"],
    answer:
      "There are 46 standard reports. Each exports as PDF, Excel, CSV or Word and can be emailed on a schedule. You can also build your own.",
  },
  {
    id: "person",
    question: "I want to talk to a person",
    keys: ["person", "human", "someone", "call", "contact", "speak", "talk", "sales", "support", "help"],
    answer: "Call +91 74173 73037 or email support@lasmobility.com. You can also leave your number and we will call you.",
    offerDemo: true,
  },
];

export const CHAT_FALLBACK =
  "I do not have a prepared answer for that. Call +91 74173 73037, or leave your number and we will call you back.";

/** Picks the answer whose keywords best match the text, or null. */
export function findAnswer(text: string): ChatAnswer | null {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  let best: ChatAnswer | null = null;
  let bestScore = 0;
  for (const a of CHAT_ANSWERS) {
    let score = 0;
    for (const w of words) if (a.keys.includes(w)) score += w.length > 3 ? 2 : 1;
    if (score > bestScore) {
      best = a;
      bestScore = score;
    }
  }
  return bestScore >= 2 ? best : null;
}
