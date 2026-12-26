import type { ReactNode } from "react";

/**
 * Everything a feature page says, apart from its demo. One file per feature in
 * `components/pages/features/content/<slug>.tsx`; the page frame lays it out
 * in the same order on every feature page: demo, problem, how it works,
 * hardware, related features, questions.
 *
 * Claims must come from V2-PLAN.md section 5. Keep every string short.
 */
export interface FeatureContent {
  /** Matches an entry in FEATURES (data/site.ts). */
  slug: string;
  /** The page's h1: what the visitor gets, in plain words. */
  title: string;
  /** One or two sentences under the h1. */
  lead: string;
  /** For search results: about 150 characters. */
  description: string;

  demo: {
    /** Heading above the demo, e.g. "Follow a van across town". */
    title: string;
    /** One line that tells the visitor what to do with it. */
    hint: string;
  };

  problem: {
    /** h2, the problem in the visitor's words. */
    title: string;
    /** Two or three short paragraphs. */
    body: string[];
    /** How the problem shows up day to day; a plain list, three to five items. */
    signs?: string[];
  };

  how: {
    title: string;
    /** In order. Each step is one thing that happens, not a slogan. */
    steps: { title: string; body: string }[];
    /** A reference that belongs with the steps and needs the full width: a list, a table. */
    after?: ReactNode;
    /** An honest limit or condition, printed last. */
    note?: ReactNode;
  };

  hardware: {
    title: string;
    intro?: string;
    /** What has to be fitted or set up. `need`: "required" or "optional". */
    items: { name: string; detail: string; need: "required" | "optional" }[];
    note?: ReactNode;
  };

  /** Slugs of two to four other features, most relevant first. */
  related: string[];

  /** Three to five real questions a fleet manager would ask, with plain answers. */
  questions: { q: string; a: string }[];
}
