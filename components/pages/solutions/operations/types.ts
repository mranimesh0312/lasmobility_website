import type { FaqItem } from "@/components/ui/Faq";
import type { VehicleKind } from "@/data/site";

export type Tone = "night" | "ink" | "mist" | "white";

/** What one lane holds for one stage of the run. */
export interface Cell {
  /** What was recorded, in words. Phones show the words alone. */
  text?: string;
  /** Wide screens draw these: stretches of the stage, each from and to as a share of it (0 to 1). */
  bars?: [number, number][];
  /** Single marks along the stage, each at a share of it (0 to 1). A checkpoint is reached or missed. */
  marks?: { at: number; kind?: "reached" | "missed" }[];
  /** A level, as a share of full (0 to 1). Used for the tank. */
  level?: number;
  /** An alert raised during the stage. "info" is printed without a warning colour. */
  alert?: { kind: "info" | "warn" | "crit"; label: string };
}

/** One kind of record, followed across the whole run. */
export interface Lane {
  label: string;
  /** One cell per stage, in the same order. */
  cells: Cell[];
}

export interface Stage {
  /** Clock time the stage begins, "05:40". */
  time: string;
  name: string;
  note: string;
}

/**
 * One run, as the platform has it on record once the vehicle is back: the
 * stages in time order, and for each kind of record what was stored in each
 * stage. All of it is demo data.
 */
export interface Run {
  title: string;
  /** Which vehicle and which day. */
  context: string;
  vehicle: VehicleKind;
  /** Read aloud for the drawing: "Box truck". */
  vehicleName: string;
  /** The stage the vehicle is drawn in, counting from 0. */
  parkedAt: number;
  stages: Stage[];
  lanes: Lane[];
  /** A line under the strip: a rule the product applies, or what it does not do. */
  foot: string;
}

export interface OfficeRow {
  name: string;
  kind: "Screen" | "Alerts" | "Report";
  shows: string;
}

/** Everything one operation page says. Claims come from V2-PLAN.md section 5; details were read in the product source. */
export interface OperationContent {
  slug: string;
  href: string;
  name: string;
  /** The page's h1. */
  title: string;
  lead: string;
  /** Browser title, without the brand. */
  metaTitle: string;
  /** About 150 characters, for search results. */
  description: string;
  /** The run sheet. The enterprise page has none: its visual is the organisation. */
  run?: Run;
  office: {
    intro: string;
    rows: OfficeRow[];
  };
  /** Feature slugs, three to five. */
  features: string[];
  /** The matching industry page, or for the enterprise page the technology page. */
  twin: { href: string; label: string; title: string; text: string };
  /** Ends the questions heading: "Questions about a truck run." */
  asked: string;
  questions: FaqItem[];
  tones: { head: Tone; office: Tone; next: Tone; questions: Tone };
}
