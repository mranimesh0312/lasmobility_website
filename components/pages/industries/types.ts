import type { FaqItem } from "@/components/ui/Faq";
import type { VehicleKind } from "@/data/site";

export type Tone = "night" | "ink" | "teal" | "mist" | "white";

/** A link printed as the answer to a problem: a feature page, or the nearest page for a part of the platform that has none of its own. */
export interface AnswerLink {
  href: string;
  label: string;
}

/** One problem, placed in the fleet's day, with the feature that deals with it. */
export interface Moment {
  /** Clock time in the example day, "05:40". */
  time: string;
  /** Where the vehicle is, or what is going on. */
  place: string;
  /** The problem, as the person running the fleet would put it. */
  problem: string;
  answer: AnswerLink;
  /** One sentence on what the screen shows. */
  shows: string;
  /** Set when the moment raises an alert. Amber and red are for alerts only. */
  alert?: { kind: "warn" | "crit"; label: string };
  /** Kept for the industry's own page; left off the hub's short list. */
  pageOnly?: boolean;
}

/**
 * Everything one industry says, for the hub panel and for its own page.
 * Claims come from V2-PLAN.md section 5 (details checked in the product
 * source). Demo plates, names and times are made up and labelled as such.
 */
export interface IndustryContent {
  slug: string;
  href: string;
  name: string;
  line: string;
  vehicle: VehicleKind;
  /** The vehicle in running text: "truck", "school bus". */
  vehicleWord: string;
  /** The fleet in the plural, for headings: "trucks", "school buses". */
  fleetWord: string;
  /** Where the main visual sits: under the words across the page, or beside them. */
  layout: "wide" | "side";

  /** The page's h1. */
  title: string;
  lead: string;
  /** Browser title, without the brand. */
  metaTitle: string;
  /** About 150 characters, for search results. */
  description: string;
  /** Link text from the hub panel to the page. */
  follow: string;

  day: {
    title: string;
    intro: string;
    moments: Moment[];
  };

  screen: {
    /** One or two sentences on what the widget is. */
    text: string;
    /** Two or three plain facts about that screen. */
    points: string[];
  };

  questions: FaqItem[];

  /** The matching page under /solutions, where one exists, with its one-line description. */
  twin?: AnswerLink & { text: string };
  /** For industries with no twin: one page worth reading next. */
  related?: AnswerLink & { text: string };

  tones: { head: Tone; day: Tone; screen: Tone; questions: Tone; next: Tone };
}
