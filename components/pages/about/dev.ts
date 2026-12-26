/**
 * True where gap markers print: while developing, and on a build made with
 * NEXT_PUBLIC_SHOW_NEEDS=1. It is the same test as `components/ui/Need` and
 * `components/ui/PhotoSlot` make, for a block that holds nothing but markers
 * and so has to vanish with them: a ledger row, a whole section.
 *
 * Such a block also carries `data-dev-only`, so a check can take it out of
 * the page and look at what a visitor gets.
 */
export const SHOW_NEEDS = process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_SHOW_NEEDS === "1";
